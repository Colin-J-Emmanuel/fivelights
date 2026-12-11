import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="notice surface notice-page">
      <h1 className="page-title">Page not found</h1>
      <p>That address doesn't match any page on Five Lights.</p>
      <Link to="/" className="button button-glass">
        Go to all movies
      </Link>
    </div>
  )
}
