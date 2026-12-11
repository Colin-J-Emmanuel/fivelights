import { describe, expect, it } from 'vitest'
// Vite's ?raw import gives the file's text, without needing Node's fs in browser-typed code.
import html from '../../index.html?raw'
import { otherTheme, parseTheme, resolveTheme, THEME_KEY } from './theme'

describe('parseTheme', () => {
  it.each(['light', 'dark'] as const)('accepts %s', (t) => {
    expect(parseTheme(t)).toBe(t)
  })

  it.each([null, undefined, '', 'Dark', 'system', 'blue', 1, {}])('rejects %j', (v) => {
    expect(parseTheme(v)).toBeNull()
  })
})

describe('resolveTheme', () => {
  it('uses a saved choice over the system setting', () => {
    expect(resolveTheme('dark', true)).toBe('dark')
    expect(resolveTheme('light', false)).toBe('light')
  })

  it('follows the system when nothing is saved', () => {
    expect(resolveTheme(null, true)).toBe('light')
    expect(resolveTheme(null, false)).toBe('dark')
  })
})

describe('otherTheme', () => {
  it('flips between the two', () => {
    expect(otherTheme('dark')).toBe('light')
    expect(otherTheme('light')).toBe('dark')
  })
})

describe('index.html pre-paint script', () => {
  it('reads the same storage key as the app', () => {
    expect(html).toContain(`'${THEME_KEY}'`)
  })

  it('sets data-theme before the app loads', () => {
    expect(html.indexOf('dataset.theme')).toBeGreaterThan(-1)
    expect(html.indexOf('dataset.theme')).toBeLessThan(html.indexOf('src="/src/main.tsx"'))
  })
})
