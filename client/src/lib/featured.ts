import type { Movie } from '../api/types'

// pickFeatured chooses the film for the home page's hero: the best-ranked one
// (ranking value 1 = Excellent), keeping catalog order on ties so the pick is stable
// between visits. Unranked films (value 999) only qualify when nothing is ranked.
export function pickFeatured(movies: readonly Movie[]): Movie | null {
  let best: Movie | null = null
  for (const m of movies) {
    if (best === null || m.ranking.ranking_value < best.ranking.ranking_value) best = m
  }
  return best
}
