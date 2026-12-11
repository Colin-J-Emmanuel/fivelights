import type { Movie } from '../api/types'
import { MovieCard, MovieCardSkeleton } from './MovieCard'

const SKELETON_COUNT = 8

// movies === null means "still loading": the grid shows placeholders in its own shape.
export function MovieGrid({ movies }: { movies: Movie[] | null }) {
  if (movies === null) {
    return (
      <ul className="movie-grid" aria-busy="true" aria-label="Loading movies">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <li key={i}>
            <MovieCardSkeleton />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="movie-grid">
      {movies.map((m) => (
        <li key={m.imdb_id}>
          <MovieCard movie={m} />
        </li>
      ))}
    </ul>
  )
}
