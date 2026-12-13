import type { VercelApiHandler } from '@vercel/node'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration.js'

dayjs.extend(duration)

const handler: VercelApiHandler = async (req, res) => {
	if (!process.env.YOUTUBE_TOKEN) {
		res.status(400).send({ message: 'missing youtube token' })
		return
	}

	const { youtube_url } = req.body as { youtube_url: string }

	const youtubeId = (youtube_url || '').match(/(?:\/|\?v=)?([\w-]{11})$/)?.[1]

	if (!youtubeId) {
		res.status(400).send({ message: 'invalid youtube_url' })
		return
	}

	const url = 'https://www.googleapis.com/youtube/v3/videos'
	const searchParams = new URLSearchParams({
		id: youtubeId,
		part: 'contentDetails,player',
		key: process.env.YOUTUBE_TOKEN,
		maxHeight: '8192',
		maxWidth: '8192',
	})

	try {
		const response = await fetch(`${url}?${searchParams}`)
		const body = await response.json()
		const duration = dayjs
			.duration(body.items[0].contentDetails.duration)
			.asSeconds()
		const matchGroup = body.items[0].player.embedHtml.match(
			/width="(?<width>\d+)" height="(?<height>\d+)"/,
		)
		let isVertical = false
		if (matchGroup) {
			const width = +matchGroup.groups.width
			const height = +matchGroup.groups.height
			isVertical = width < height
		}
		res
			.setHeader('Cache-Control', `max-age=86400, public`)
			.send({ duration, is_vertical: isVertical })
	} catch {
		res.status(400).send({ message: 'error' })
	}
}

export default handler
