import { describe, expect, it } from 'vitest'
import { isYouTubeId, stillSources } from './youtube'

describe('isYouTubeId', () => {
  it.each(['PLl99DlL6b4', 'YoHD9XEInc0', 'a_b-C_d-E_f'])('accepts %s', (id) => {
    expect(isYouTubeId(id)).toBe(true)
  })

  it.each([
    ['empty', ''],
    ['too short', 'PLl99DlL6b'],
    ['too long', 'PLl99DlL6b44'],
    ['path traversal', '../../../ab'],
    ['URL characters', 'abc?def=gh1'],
    ['whitespace', 'PLl99DlL6b '],
  ])('rejects %s', (_, id) => {
    expect(isYouTubeId(id)).toBe(false)
  })
})

describe('stillSources', () => {
  const base = 'https://i.ytimg.com/vi/PLl99DlL6b4'

  it('tries the plain HD frame, then the plain standard frame, then the designed thumbnail', () => {
    expect(stillSources('PLl99DlL6b4', 'maxres')).toEqual([`${base}/maxres2.jpg`, `${base}/hq2.jpg`, `${base}/hqdefault.jpg`])
  })

  it('skips HD for standard quality', () => {
    expect(stillSources('PLl99DlL6b4', 'hq')).toEqual([`${base}/hq2.jpg`, `${base}/hqdefault.jpg`])
  })

  it('returns no URLs at all for an invalid ID', () => {
    expect(stillSources('"><script>', 'hq')).toEqual([])
    expect(stillSources('', 'maxres')).toEqual([])
  })
})
