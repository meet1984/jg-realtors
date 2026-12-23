import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { EASE_ARCHITECTURAL } from './motion/motionTokens'

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about', end: false },
  { label: 'Listings', to: '/listings', end: false },
]

const MOBILE_LINKS = [
  ...NAV_LINKS,
  { label: 'Contact', to: '/contact', end: false },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const { pathname } = useLocation()
  const isOverlay = pathname === '/'

  useEffect(() => {
    if (!menuOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <motion.header
        className={`site-header ${
          isOverlay ? 'site-header--overlay' : 'site-header--solid'
        }`}
        initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: EASE_ARCHITECTURAL }}
      >
        <div className="container site-header__inner">
          <Link to="/" className="site-header__brand" aria-label="Jassi — Home">
            <span className="site-header__brand-mark" aria-hidden="true" />
            <span>Jassi</span>
          </Link>

          <nav className="site-header__nav" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `site-header__link${
                    isActive ? ' site-header__link--active' : ''
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `site-header__cta${isActive ? ' site-header__cta--active' : ''}`
            }
          >
            Contact Us
          </NavLink>

          <button
            type="button"
            className="site-header__menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(true)}
          >
            <span>Menu</span>
            <span className="site-header__menu-icon" aria-hidden="true">
              <span className="site-header__menu-line" />
              <span className="site-header__menu-line" />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-navigation"
            className="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_ARCHITECTURAL }}
          >
            <div className="mobile-nav__top">
              <Link
                to="/"
                className="site-header__brand"
                onClick={closeMenu}
              >
                <span className="site-header__brand-mark" aria-hidden="true" />
                <span>Jassi</span>
              </Link>
              <button
                type="button"
                className="mobile-nav__close"
                onClick={closeMenu}
              >
                Close
              </button>
            </div>

            <nav className="mobile-nav__links" aria-label="Mobile primary">
              {MOBILE_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `mobile-nav__link${
                      isActive ? ' mobile-nav__link--active' : ''
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="mobile-nav__footer">
              <p className="mobile-nav__meta">
                New Delhi &middot; Gurugram &middot; North Goa
              </p>
              <Link to="/contact" className="btn-primary" onClick={closeMenu}>
                Schedule a Private Viewing
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
