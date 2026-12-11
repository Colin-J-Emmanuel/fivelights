import { useEffect, useState } from 'react'
import { otherTheme, parseTheme, readSavedTheme, resolveTheme, saveTheme, THEME_COLOR, type Theme } from '../lib/theme'
import { Icon } from './Icon'

const LIGHT_QUERY = '(prefers-color-scheme: light)'

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
}

export function ThemeToggle() {
  // index.html has already applied a theme before React started; start from that.
  const [theme, setTheme] = useState<Theme>(
    () => parseTheme(document.documentElement.dataset.theme) ?? resolveTheme(readSavedTheme(), matchMedia(LIGHT_QUERY).matches),
  )

  useEffect(() => {
    apply(theme)
  }, [theme])

  // Until the visitor picks a theme, follow the system setting live.
  useEffect(() => {
    const query = matchMedia(LIGHT_QUERY)
    const onChange = () => {
      if (readSavedTheme() === null) setTheme(resolveTheme(null, query.matches))
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const next = otherTheme(theme)

  return (
    <button
      type="button"
      className="theme-toggle glass"
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      onClick={() => {
        saveTheme(next)
        setTheme(next)
      }}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}
