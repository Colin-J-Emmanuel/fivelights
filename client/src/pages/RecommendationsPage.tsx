import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, errorMessage } from '../api/client'
import type { Movie } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { MovieGrid } from '../components/MovieGrid'

export function RecommendationsPage() {
  const { user } = useAuth()
  const [movies, setMovies] = useState<Movie[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    api<Movie[]>('/recommendations?limit=12', { signal: controller.signal })
      .then(setMovies)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(errorMessage(err))
      })
    return () => controller.abort()
  }, [])

  const genres = user?.favorite_genres.map((g) => g.genre_name) ?? []

  return (
    <>
      <div className="section-head section-head-page">
        <h1 className="page-title">For you</h1>
        <p className="lede">Films ranked Okay or better in your favorite genres, best first.</p>
        {genres.length > 0 && (
          <ul className="tags" aria-label="Your genres">
            {genres.map((g) => (
              <li key={g} className="tag">
                {g}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error ? (
        <div className="notice surface" role="alert">
          <p className="notice-title">Couldn't load recommendations</p>
          <p>{error}</p>
        </div>
      ) : movies && movies.length === 0 ? (
        <div className="notice surface">
          <p className="notice-title">Nothing here yet</p>
          <p>Nothing in your genres is ranked Okay or better. New reviews appear here as they're written.</p>
          <Link to="/" className="button button-glass">
            Browse all movies
          </Link>
        </div>
      ) : (
        <MovieGrid movies={movies} />
      )}
    </>
  )
}
