export type Theme = 'light' | 'dark'

// The visitor's choice, kept in their browser. index.html reads the same key in a tiny
// script that runs before the page paints, so the page never flashes the wrong theme;
// theme.test.ts checks the two stay in sync.
export const THEME_KEY = 'fivelights-theme'

export const THEME_COLOR: Record<Theme, string> = { dark: '#06080f', light: '#f1f3f7' }

export function parseTheme(value: unknown): Theme | null {
  return value === 'light' || value === 'dark' ? value : null
}

// No saved choice means "follow the system setting".
export function resolveTheme(saved: Theme | null, systemPrefersLight: boolean): Theme {
  return saved ?? (systemPrefersLight ? 'light' : 'dark')
}

export function otherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark'
}

// Storage can be missing or throw (private windows, blocked site data): the toggle
// still works for the visit, it just isn't remembered.
export function readSavedTheme(): Theme | null {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY))
  } catch {
    return null
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Not remembered; nothing else to do.
  }
}
