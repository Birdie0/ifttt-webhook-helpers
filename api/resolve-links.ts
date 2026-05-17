import type { VercelApiHandler } from '@vercel/node'

const handler: VercelApiHandler = async (req, res) => {
	let { text = '', domains = [] } = req.body as {
		text: string
		domains: string[]
	}
	const domainsGroup = domains.map((d) => d.replaceAll('.', '\\.')).join('|')
	const occurrences = text.matchAll(
		new RegExp(`https?://(?:${domainsGroup})/\\w+`, 'g'),
	)

	const toReplace = new Map<string, string>()
	for (const [link] of occurrences) {
		if (toReplace.has(link)) {
			continue
		}

		// eslint-disable-next-line no-await-in-loop
		const response = await fetch(link, { method: 'HEAD' })
		toReplace.set(link, response.url)
	}

	for (const [link, resolvedUrl] of toReplace) {
		text = text.replaceAll(link, resolvedUrl)
	}

	res.send({ text })
}

export default handler
