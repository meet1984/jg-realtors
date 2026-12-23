import { Link, NavLink } from 'react-router-dom'
import { useSiteMode } from '../context/useSiteMode'
import { getContactConfig } from '../utils/contactConfig'

const FOOTER_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about', end: false },
  { label: 'Listings', to: '/listings', end: false },
  { label: 'Contact', to: '/contact', end: false },
]

export function Footer() {
  const { isLive, backendReachable } = useSiteMode()
  const { location } = getContactConfig()

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand-col">
            <Link to="/" className="site-header__brand site-footer__brand">
              <span className="site-header__brand-mark" aria-hidden="true" />
              <span>Jassi</span>
            </Link>
            <p className="site-footer__summary">
              Private architectural residences managed with quiet care and
              personal viewings.
            </p>
          </div>

          <nav className="site-footer__col" aria-label="Footer navigation">
            <p className="site-footer__label">Navigation</p>
            <ul className="site-footer__list">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      `site-footer__link${
                        isActive ? ' site-footer__link--active' : ''
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer__col">
            <p className="site-footer__label">Explore</p>
            <ul className="site-footer__list">
              {isLive ? (
                <>
                  <li>
                    <Link
                      to="/listings?purpose=sale"
                      className="site-footer__link"
                    >
                      Properties for Sale
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/listings?purpose=rent"
                      className="site-footer__link"
                    >
                      Properties for Rent
                    </Link>
                  </li>
                </>
              ) : (
                <li>
                  <Link to="/listings" className="site-footer__link">
                    Architectural Collection
                  </Link>
                </li>
              )}
              {backendReachable ? (
                <li>
                  <Link to="/admin" className="site-footer__link">
                    Admin Login
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__locations">
            {location || 'New Delhi · Gurugram · North Goa'}
          </p>
          <p className="site-footer__meta">
            Private appointments upon request
          </p>
        </div>
      </div>
    </footer>
  )
}
