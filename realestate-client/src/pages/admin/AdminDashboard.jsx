import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../components/FeedbackStates'
import { adminApi } from '../../services/adminApi'
import {
  formatInrPrice,
  formatPropertyStatus,
  formatShortDate,
} from '../../utils/formatters'

export function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const loadDashboard = () => {
    setLoading(true)
    setError('')
    setReloadKey((k) => k + 1)
  }

  useEffect(() => {
    let active = true
    adminApi
      .getDashboard()
      .then((res) => {
        if (active) setData(res.data)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load dashboard metrics.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <p className="section-label">Overview</p>
          <h1 className="admin-page__title">Dashboard</h1>
        </div>
        <Link to="/admin/properties/new" className="btn-primary">
          + Add Property
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading dashboard…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : data ? (
        <>
          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <p className="spec-item__label">Total Properties</p>
              <p className="admin-stat-card__value tabular-nums">
                {data.counts.total}
              </p>
              <p className="admin-stat-card__meta tabular-nums">
                {data.counts.published} published &middot; {data.counts.drafts}{' '}
                draft
              </p>
            </div>

            <div className="admin-stat-card">
              <p className="spec-item__label">Available</p>
              <p className="admin-stat-card__value tabular-nums">
                {data.counts.available}
              </p>
              <p className="admin-stat-card__meta">Ready for enquiries</p>
            </div>

            <div className="admin-stat-card">
              <p className="spec-item__label">Sold</p>
              <p className="admin-stat-card__value tabular-nums">
                {data.counts.sold}
              </p>
              <p className="admin-stat-card__meta tabular-nums">
                {data.counts.rented} rented
              </p>
            </div>

            <div className="admin-stat-card admin-stat-card--accent">
              <p className="spec-item__label">New Enquiries</p>
              <p className="admin-stat-card__value tabular-nums">
                {data.counts.newEnquiries}
              </p>
              <p className="admin-stat-card__meta tabular-nums">
                {data.counts.totalEnquiries} total received
              </p>
            </div>
          </div>

          <div className="admin-dashboard-grid">
            <section className="admin-panel" aria-labelledby="recent-enq-title">
              <div className="admin-panel__header">
                <h2 id="recent-enq-title" className="admin-panel__title">
                  Recent Enquiries
                </h2>
                <Link to="/admin/enquiries" className="admin-text-link">
                  View All &rarr;
                </Link>
              </div>

              {data.recentEnquiries.length === 0 ? (
                <EmptyState
                  title="No enquiries yet"
                  description="Visitor enquiries submitted from property pages and Contact will appear here."
                />
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Visitor</th>
                        <th>Property</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentEnquiries.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.name}</strong>
                            <span className="admin-cell-sub">{item.phone}</span>
                          </td>
                          <td>
                            {item.property?.title ||
                              item.propertyTitleSnapshot ||
                              'General Inquiry'}
                          </td>
                          <td className="tabular-nums">
                            {formatShortDate(item.createdAt)}
                          </td>
                          <td>
                            <span
                              className={`status-pill status-pill--${item.status}`}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="admin-panel" aria-labelledby="recent-prop-title">
              <div className="admin-panel__header">
                <h2 id="recent-prop-title" className="admin-panel__title">
                  Recent Properties
                </h2>
                <Link to="/admin/properties" className="admin-text-link">
                  Manage &rarr;
                </Link>
              </div>

              {data.recentProperties.length === 0 ? (
                <EmptyState
                  title="No properties yet"
                  description="Create your first property listing to populate the site."
                  action={
                    <Link to="/admin/properties/new" className="btn-secondary">
                      Add First Property
                    </Link>
                  }
                />
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Visibility</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentProperties.map((prop) => (
                        <tr key={prop.id}>
                          <td>
                            <Link
                              to={`/admin/properties/${prop.id}/edit`}
                              className="admin-table-link"
                            >
                              {prop.title}
                            </Link>
                            <span className="admin-cell-sub">
                              {prop.locality}, {prop.city}
                            </span>
                          </td>
                          <td className="tabular-nums">
                            {formatInrPrice(prop.priceInr, prop.purpose)}
                          </td>
                          <td>
                            <span
                              className={`status-pill status-pill--${prop.status}`}
                            >
                              {formatPropertyStatus(prop.status)}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`status-pill ${
                                prop.isPublished
                                  ? 'status-pill--published'
                                  : 'status-pill--draft'
                              }`}
                            >
                              {prop.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  )
}
