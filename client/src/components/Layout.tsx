import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { BrandMark } from './BrandMark'
import { Icon } from './Icon'
import { ThemeToggle } from './ThemeToggle'

export function Layout() {
  const { status, user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <>
      {/* Two separate capsules rather than one bar: on phones the nav detaches and becomes a
          tab bar at the bottom of the screen, and it can't be nested inside another glass
          surface, because a backdrop-filter ancestor would trap its fixed positioning. */}
      <header className="topbar">
        <Link to="/" className="brand glass" aria-label="Five Lights, home">
          <BrandMark />
          <span className="brand-name">Five Lights</span>
        </Link>
        <div className="topbar-end">
          <ThemeToggle />
          <nav className="tabs glass" aria-label="Main">
          <NavLink to="/" end className="tab">
            <Icon name="film" />
            <span>Movies</span>
          </NavLink>
          {status === 'authenticated' && user && (
            <>
              <NavLink to="/recommendations" className="tab">
                <Icon name="spark" />
                <span>For you</span>
              </NavLink>
              <span className="tab-user">{user.first_name}</span>
              <button type="button" className="tab" onClick={() => void handleLogout()}>
                <Icon name="exit" />
                <span>Log out</span>
              </button>
            </>
          )}
          {status === 'anonymous' && (
            <>
              <NavLink to="/login" className="tab">
                <Icon name="user" />
                <span>Log in</span>
              </NavLink>
              <NavLink to="/register" className="tab tab-primary">
                <Icon name="plus" />
                <span>Join</span>
              </NavLink>
            </>
          )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
