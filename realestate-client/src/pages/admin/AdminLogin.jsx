import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AdminUnavailable } from '../../components/ProtectedRoute'
import { useAuth } from '../../context/useAuth'
import { useSiteMode } from '../../context/useSiteMode'

export function AdminLogin() {
  const { backendReachable } = useSiteMode()
  const { admin, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/admin'

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!backendReachable) {
    return <AdminUnavailable />
  }

  if (!loading && admin) {
    return <Navigate to={redirectTo} replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.email.trim() || !form.password) {
      setError('Enter both your email address and password.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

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

        <h1 className="admin-auth-card__title">Sign In</h1>
        <p className="admin-auth-card__subtitle">
          Manage property listings, uploaded photography, and visitor enquiries.
        </p>

        {error ? (
          <div className="admin-alert admin-alert--error" role="alert">
            {error}
          </div>
        ) : null}

        <form className="viewing-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="admin-email" className="form-field__label">
              Email Address
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="admin@domain.com"
              className="form-field__input"
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="admin-password" className="form-field__label">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
              className="form-field__input"
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="btn-primary viewing-form__submit"
            disabled={submitting}
          >
            {submitting ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <div className="admin-auth-card__footer">
          <Link to="/" className="admin-text-link">
            &larr; Return to Public Site
          </Link>
        </div>
      </div>
    </div>
  )
}
