import { useEffect, useState } from 'react'
import { api, errorMessage } from '../api/client'
import type { Movie } from '../api/types'
import { Backdrop } from '../components/Backdrop'
import { FeaturedHero, FeaturedHeroSkeleton } from '../components/FeaturedHero'
import { MovieGrid } from '../components/MovieGrid'
import { pickFeatured } from '../lib/featured'

export function HomePage() {
  const [movies, setMovies] = useState<Movie[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    api<Movie[]>('/movies', { signal: controller.signal })
      .then(setMovies)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(errorMessage(err))
      })
    return () => controller.abort()
  }, [])

  const featured = movies ? pickFeatured(movies) : null

  return (
    <>
      {/* The featured film's colours light the whole page, as on a movie page. */}
      {featured && <Backdrop youtubeId={featured.youtube_id} />}
      {error ? null : movies === null ? <FeaturedHeroSkeleton /> : featured && <FeaturedHero movie={featured} />}
      <div className="section-head">
        <h1 className="section-title">Now showing</h1>
        <p className="lede">Every film is reviewed by our editor, and the review is ranked on five lights.</p>
      </div>
      {error ? (
        <div className="notice surface" role="alert">
          <p className="notice-title">Couldn't load movies</p>
          <p>{error}</p>
        </div>
      ) : (
        <MovieGrid movies={movies} />
      )}
    </>
  )
}
