import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
// Fonts are bundled with the app instead of loaded from Google Fonts: one less third
// party on every page view, and no flash of fallback text from a slow font server.
import '@fontsource-variable/instrument-sans'
import '@fontsource/instrument-serif/400.css'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
