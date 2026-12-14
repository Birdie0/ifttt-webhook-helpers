import type { VercelApiHandler } from '@vercel/node'

const handler: VercelApiHandler = async (req, res) => {
	if (!process.env.YOUTUBE_TOKEN) {
		res.status(400).send({ message: 'missing youtube token' })
		return
	}

	const { youtube_url } = req.body as { youtube_url: string }

	const youtubeId = (youtube_url || '').match(/[\w-]{11}$/)?.[0]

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
		const duration = Temporal.Duration.from(
			body.items[0].contentDetails.duration,
		).total({ unit: 'second' })
		const { embedWidth, embedHeight } = body.items[0].player.embedHtml
		const isVertical = +embedWidth < +embedHeight
		res.send({ duration, is_vertical: isVertical })
	} catch {
		res.status(400).send({ message: 'error' })
	}
}

export default handler
