import { Link } from 'react-router'
import type { Movie } from '../api/types'
import { NOT_RANKED_VALUE } from '../lib/ranking'
import { RankingBulbs } from './RankingBulbs'
import { Still } from './Still'

export function FeaturedHero({ movie }: { movie: Movie }) {
  const ranked = movie.ranking.ranking_value !== NOT_RANKED_VALUE

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-media" aria-hidden="true">
        <div className="hero-crop">
          <Still youtubeId={movie.youtube_id} quality="maxres" eager className="hero-still" />
        </div>
      </div>
      <div className="hero-content">
        <p className="eyebrow">{ranked ? "Editor's pick" : 'Now showing'}</p>
        <h2 id="hero-title" className="hero-title">
          {movie.title}
        </h2>
        <p className="hero-meta">{movie.genre.map((g) => g.genre_name).join(' · ')}</p>
        {movie.admin_review && <p className="hero-quote">“{movie.admin_review}”</p>}
        <div className="hero-actions">
          <Link to={`/movies/${movie.imdb_id}`} className="button">
            Watch the trailer
          </Link>
          <div className="chip glass">
            <RankingBulbs ranking={movie.ranking} />
          </div>
        </div>
      </div>
    </section>
  )
}

export function FeaturedHeroSkeleton() {
  return <div className="hero hero-skeleton shimmer" aria-hidden="true" />
}
