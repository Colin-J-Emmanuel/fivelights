import { describe, expect, it } from 'vitest'
import type { Movie } from '../api/types'
import { pickFeatured } from './featured'

function movie(id: string, value: number): Movie {
  return {
    _id: id,
    imdb_id: id,
    title: id,
    poster_path: '',
    youtube_id: 'PLl99DlL6b4',
    genre: [],
    admin_review: '',
    ranking: { ranking_value: value, ranking_name: value === 999 ? 'Not_Ranked' : 'Ranked' },
  }
}

describe('pickFeatured', () => {
  it('picks the best-ranked film', () => {
    expect(pickFeatured([movie('a', 3), movie('b', 1), movie('c', 2)])?.imdb_id).toBe('b')
  })

  it('keeps catalog order on a tie', () => {
    expect(pickFeatured([movie('a', 2), movie('b', 1), movie('c', 1)])?.imdb_id).toBe('b')
  })

  it('prefers any ranked film over unranked ones', () => {
    expect(pickFeatured([movie('a', 999), movie('b', 5)])?.imdb_id).toBe('b')
  })

  it('falls back to the first film when nothing is ranked', () => {
    expect(pickFeatured([movie('a', 999), movie('b', 999)])?.imdb_id).toBe('a')
  })

  it('returns null for an empty catalog', () => {
    expect(pickFeatured([])).toBeNull()
  })
})
