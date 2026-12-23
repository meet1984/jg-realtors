import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', end: true },
  { label: 'Properties', to: '/admin/properties', end: false },
  { label: 'Enquiries', to: '/admin/enquiries', end: false },
]

export function AdminLayout() {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()
  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => {
    if (!navOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setNavOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navOpen])

  const handleSignOut = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      {/* Mobile Topbar */}
      <header className="admin-mobile-bar">
        <Link to="/admin" className="site-header__brand">
          <span className="site-header__brand-mark" aria-hidden="true" />
          <span>Jassi Admin</span>
        </Link>
        <button
          type="button"
          className="admin-mobile-bar__toggle"
          aria-expanded={navOpen}
          onClick={() => setNavOpen((prev) => !prev)}
        >
          {navOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`admin-sidebar${navOpen ? ' admin-sidebar--open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="admin-sidebar__top">
          <Link
            to="/admin"
            className="site-header__brand"
            onClick={() => setNavOpen(false)}
          >
            <span className="site-header__brand-mark" aria-hidden="true" />
            <span>Jassi</span>
          </Link>
          <p className="admin-sidebar__subtitle">Admin Portal</p>
        </div>

        <nav className="admin-sidebar__nav">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setNavOpen(false)}
              className={({ isActive }) =>
                `admin-sidebar__link${
                  isActive ? ' admin-sidebar__link--active' : ''
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          {admin ? (
            <div className="admin-sidebar__user">
              <p className="admin-sidebar__user-name">{admin.name}</p>
              <p className="admin-sidebar__user-email">{admin.email}</p>
            </div>
          ) : null}

          <Link
            to="/"
            className="admin-sidebar__utility"
            onClick={() => setNavOpen(false)}
          >
            View Public Site &rarr;
          </Link>
          <button
            type="button"
            className="admin-sidebar__utility admin-sidebar__logout"
            onClick={handleSignOut}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-content">
        <div className="admin-content__inner">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
