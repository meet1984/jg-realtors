import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { LoadingState } from './FeedbackStates'

export function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth()
  const location = useLocation()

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
