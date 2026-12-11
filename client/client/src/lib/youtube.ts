// A YouTube video ID is exactly 11 characters from this set. Anything else is refused
// before it can become part of a URL — for the trailer embed and for its still images alike.
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/

export function isYouTubeId(id: string): boolean {
  return YOUTUBE_ID.test(id)
}

export type StillQuality = 'maxres' | 'hq'

const BASE = 'https://i.ytimg.com/vi'

// stillSources lists the images to try for a film, best first.
//
// A video's "default" thumbnail is whatever its uploader designed, often with a channel
// logo or words like "OFFICIAL TRAILER" drawn in, which then collide with our own title.
// YouTube also captures plain frames from the middle of every video ("…2.jpg"), so those
// come first. HD frames ("maxres") exist only for HD uploads; "hq" frames always exist.
// The designed thumbnail is the last resort.
export function stillSources(id: string, quality: StillQuality): string[] {
  if (!isYouTubeId(id)) return []
  const plain = quality === 'maxres' ? ['maxres2', 'hq2'] : ['hq2']
  return [...plain, 'hqdefault'].map((file) => `${BASE}/${id}/${file}.jpg`)
}
