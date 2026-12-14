export interface Video {
	contentDetails: {
		duration: string
	}
	player: {
		embedHeight: string
		embedWidth: string
	}
}

export interface VideoList {
	items: Video[]
}
