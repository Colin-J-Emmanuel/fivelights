import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, ApiError, errorMessage } from '../api/client'
import type { Movie } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { Backdrop } from '../components/Backdrop'
import { RankingBulbs } from '../components/RankingBulbs'
import { ReviewEditor } from '../components/ReviewEditor'
import { Trailer } from '../components/Trailer'

export function MovieDetailPage() {
  const { imdbId = '' } = useParams()
  // A new key per movie gives each one fresh state, so a previous movie never flashes on screen.
  return <MovieDetail key={imdbId} imdbId={imdbId} />
}

function MovieDetail({ imdbId }: { imdbId: string }) {
  const { user } = useAuth()
  const [movie, setMovie] = useState<Movie | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    api<Movie>(`/movies/${encodeURIComponent(imdbId)}`, { signal: controller.signal })
      .then(setMovie)
      .catch((err) => {
        if (err.name === 'AbortError') return
        const notFound = err instanceof ApiError && (err.status === 404 || err.status === 400)
        setError(notFound ? "We couldn't find that movie." : errorMessage(err))
      })
    return () => controller.abort()
  }, [imdbId])

  if (error) {
    return (
      <div className="notice surface notice-page">
        <h1 className="page-title">Movie not found</h1>
        <p>{error}</p>
        <Link to="/" className="button button-glass">
          Go to all movies
        </Link>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="detail-skeleton" aria-busy="true" aria-label="Loading movie">
        <div className="shimmer line line-hero" />
        <div className="detail">
          <div className="shimmer trailer" />
          <div className="shimmer panel-skeleton" />
        </div>
      </div>
    )
  }

  return (
    <>
      <Backdrop youtubeId={movie.youtube_id} />
      <Link to="/" className="back glass">
        <span aria-hidden="true">←</span> All movies
      </Link>
      <header className="detail-head">
        <ul className="tags" aria-label="Genres">
          {movie.genre.map((g) => (
            <li key={g.genre_id} className="tag">
              {g.genre_name}
            </li>
          ))}
        </ul>
        <h1 className="page-title">{movie.title}</h1>
      </header>
      <div className="detail">
        <Trailer youtubeId={movie.youtube_id} title={movie.title} />
        <section className="review surface" aria-labelledby="review-heading">
          <h2 id="review-heading" className="eyebrow">
            Our review
          </h2>
          {/* Keyed by ranking so the bulbs replay their warm-up when a save changes it. */}
          <RankingBulbs key={movie.ranking.ranking_value} ranking={movie.ranking} size="large" />
          <p className="review-text">{movie.admin_review || 'Not reviewed yet.'}</p>
          {user?.role === 'ADMIN' && <ReviewEditor movie={movie} onSaved={setMovie} />}
        </section>
      </div>
    </>
  )
}
