import type { VercelApiHandler } from '@vercel/node'
import type { VideoList } from '../types/youtube'

const handler: VercelApiHandler = async (req, res) => {
	if (!process.env.YOUTUBE_TOKEN) {
		res.status(400).send({ message: 'missing youtube token' })
		return
	}

	const { youtube_url } = req.body as { youtube_url: string }

	const youtubeId = (youtube_url || '').match(/[\w-]{11}$/)?.[0]

	if (!youtubeId) {
		res.status(422).send({ message: 'invalid youtube_url' })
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
		if (!response.ok) {
			res.status(400).send({ message: 'youtube api request failed' })
			return
		}

		const body = (await response.json()) as VideoList
		const video = body.items[0]
		if (!video) {
			res.status(404).send({ message: 'video not found' })
			return
		}

		const duration = Temporal.Duration.from(
			video.contentDetails.duration,
		).total('seconds')
		const { embedWidth, embedHeight } = video.player
		const isVertical = +embedWidth < +embedHeight
		res.send({ duration, is_vertical: isVertical })
	} catch (error) {
		console.error(error)
		res.status(500).send({ message: 'error' })
	}
}

export default handler
