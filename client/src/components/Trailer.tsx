import { isYouTubeId } from '../lib/youtube'

export function Trailer({ youtubeId, title }: { youtubeId: string; title: string }) {
  if (!isYouTubeId(youtubeId)) {
    return (
      <div className="trailer trailer-missing">
        <p>No trailer for this movie yet.</p>
      </div>
    )
  }

  return (
    <iframe
      className="trailer"
      src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
      title={`${title} trailer`}
      loading="lazy"
      allow="encrypted-media; picture-in-picture; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
    />
  )
}
