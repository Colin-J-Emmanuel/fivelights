import { useState, type SyntheticEvent } from 'react'
import { stillSources, type StillQuality } from '../lib/youtube'

// YouTube answers a missing image with a 120×90 grey placeholder, sometimes with a 404
// and sometimes without, so both an error and a tiny image mean "try the next source".
const PLACEHOLDER_WIDTH = 120

interface StillProps {
  youtubeId: string
  className?: string
  quality?: StillQuality
  eager?: boolean
}

// Still shows a frame from the film's trailer. It is decorative: the title next to it
// carries the meaning, so the image has empty alt text.
export function Still({ youtubeId, className = '', quality = 'hq', eager = false }: StillProps) {
  const sources = stillSources(youtubeId, quality)
  const [index, setIndex] = useState(0)
  const src = sources[index]

  function next() {
    setIndex((i) => i + 1)
  }

  function handleLoad(e: SyntheticEvent<HTMLImageElement>) {
    if (e.currentTarget.naturalWidth <= PLACEHOLDER_WIDTH) next()
  }

  if (!src) return <div className={`still still-empty ${className}`} aria-hidden="true" />

  return (
    <img
      key={src}
      className={`still ${className}`}
      src={src}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={handleLoad}
      onError={next}
    />
  )
}
