import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useSiteMode } from '../context/useSiteMode'
import { LoadingState } from './FeedbackStates'

export function AdminUnavailable() {
  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-card">
        <div className="admin-auth-card__brand">
          <Link to="/" className="site-header__brand admin-auth-brand">
            <span className="site-header__brand-mark" aria-hidden="true" />
            <span>Jassi</span>
          </Link>
          <p className="section-label">Admin Portal</p>
        </div>

        <h1 className="admin-auth-card__title">Portal Unavailable</h1>
        <p className="admin-auth-card__subtitle">
          Admin management is available only when the site backend is connected.
          The public brochure remains fully accessible.
        </p>

        <Link to="/" className="btn-primary viewing-form__submit">
          Return to Home
        </Link>
      </div>
    </div>
  )
}

export function ProtectedRoute({ children }) {
  const { backendReachable } = useSiteMode()
  const { admin, loading } = useAuth()
  const location = useLocation()

  if (!backendReachable) {
    return <AdminUnavailable />
  }

  if (loading) {
    return (
      <div className="admin-auth-shell">
        <LoadingState message="Verifying admin session…" />
      </div>
    )
  }

  if (!admin) {
    return (
      <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
    )
  }

  return children
}
