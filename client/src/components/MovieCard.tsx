import { Link } from 'react-router'
import type { Movie } from '../api/types'
import { RankingBulbs } from './RankingBulbs'
import { Still } from './Still'

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link to={`/movies/${movie.imdb_id}`} className="card">
      <div className="card-media">
        <Still youtubeId={movie.youtube_id} />
        <div className="chip glass">
          <RankingBulbs ranking={movie.ranking} />
        </div>
      </div>
      <div className="card-body">
        <h2 className="card-title">{movie.title}</h2>
        <p className="card-meta">{movie.genre.map((g) => g.genre_name).join(' · ')}</p>
      </div>
    </Link>
  )
}

// Same footprint as a card, so the grid doesn't jump when the real ones arrive.
export function MovieCardSkeleton() {
  return (
    <div className="card card-skeleton" aria-hidden="true">
      <div className="card-media shimmer" />
      <div className="card-body">
        <div className="shimmer line line-title" />
        <div className="shimmer line line-meta" />
      </div>
    </div>
  )
}
