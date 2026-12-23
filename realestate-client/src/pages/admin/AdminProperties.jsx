import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../components/FeedbackStates'
import { adminApi } from '../../services/adminApi'
import {
  formatInrPrice,
  formatPropertyStatus,
  formatPropertyType,
  resolveImageUrl,
} from '../../utils/formatters'

export function AdminProperties() {
  const [properties, setProperties] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [filters, setFilters] = useState({ q: '', status: '', isPublished: '' })
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const loadProperties = () => {
    setLoading(true)
    setError('')
    setReloadKey((k) => k + 1)
  }

  useEffect(() => {
    let active = true
    adminApi
      .listProperties({
        q: filters.q.trim() || undefined,
        status: filters.status || undefined,
        isPublished: filters.isPublished || undefined,
        limit: 50,
      })
      .then((res) => {
        if (active) {
          setProperties(res.data || [])
          setMeta(res.meta || null)
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load properties.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [filters, reloadKey])

  const handleTogglePublish = async (property) => {
    setTogglingId(property.id)
    setActionError('')
    try {
      const nextValue = !property.isPublished
      await adminApi.togglePublish(property.id, nextValue)
      setProperties((prev) =>
        prev.map((item) =>
          item.id === property.id ? { ...item, isPublished: nextValue } : item,
        ),
      )
    } catch (err) {
      setActionError(err.message || 'Could not update publish state.')
    } finally {
      setTogglingId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    setActionError('')
    try {
      await adminApi.deleteProperty(pendingDelete.id)
      setProperties((prev) =>
        prev.filter((item) => item.id !== pendingDelete.id),
      )
      setPendingDelete(null)
    } catch (err) {
      setActionError(err.message || 'Could not delete property.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <p className="section-label">Catalog Management</p>
          <h1 className="admin-page__title">
            Properties{meta ? ` (${meta.total})` : ''}
          </h1>
        </div>
        <Link to="/admin/properties/new" className="btn-primary">
          + Add Property
        </Link>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          aria-label="Search properties"
          placeholder="Search title, city, or locality…"
          className="form-field__input admin-toolbar__search"
          value={filters.q}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, q: e.target.value }))
          }
        />

        <select
          aria-label="Filter by status"
          className="form-field__input admin-toolbar__select"
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, status: e.target.value }))
          }
        >
          <option value="">All Statuses</option>
          <option value="available">Available</option>
          <option value="sold">Sold</option>
          <option value="rented">Rented</option>
        </select>

        <select
          aria-label="Filter by visibility"
          className="form-field__input admin-toolbar__select"
          value={filters.isPublished}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, isPublished: e.target.value }))
          }
        >
          <option value="">All Visibility</option>
          <option value="true">Published</option>
          <option value="false">Drafts</option>
        </select>
      </div>

      {actionError ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {actionError}
        </div>
      ) : null}

      {loading ? (
        <LoadingState message="Loading properties…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProperties} />
      ) : properties.length === 0 ? (
        <EmptyState
          title="No properties match"
          description="Try clearing filters or add a new property listing."
          action={
            <Link to="/admin/properties/new" className="btn-secondary">
              Add Property
            </Link>
          }
        />
      ) : (
        <div className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Type / Purpose</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Published</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((property) => {
                  const thumb = resolveImageUrl(property.coverImage?.filePath)
                  return (
                    <tr key={property.id}>
                      <td>
                        <div className="admin-prop-cell">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt=""
                              className="admin-prop-thumb"
                              loading="lazy"
                            />
                          ) : (
                            <div
                              className="admin-prop-thumb admin-prop-thumb--empty"
                              aria-hidden="true"
                            >
                              No photo
                            </div>
                          )}
                          <div>
                            <strong>{property.title}</strong>
                            <span className="admin-cell-sub">
                              {property.locality}, {property.city}
                              {property.isFeatured ? ' · Featured' : ''}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span>{formatPropertyType(property.propertyType)}</span>
                        <span className="admin-cell-sub">
                          {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
                        </span>
                      </td>
                      <td className="tabular-nums">
                        {formatInrPrice(property.priceInr, property.purpose)}
                      </td>
                      <td>
                        <span
                          className={`status-pill status-pill--${property.status}`}
                        >
                          {formatPropertyStatus(property.status)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`publish-toggle${
                            property.isPublished
                              ? ' publish-toggle--on'
                              : ''
                          }`}
                          aria-pressed={property.isPublished}
                          disabled={togglingId === property.id}
                          onClick={() => handleTogglePublish(property)}
                        >
                          {togglingId === property.id
                            ? 'Saving…'
                            : property.isPublished
                              ? 'Published'
                              : 'Draft'}
                        </button>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <Link
                            to={`/admin/properties/${property.id}/edit`}
                            className="admin-action-btn"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="admin-action-btn admin-action-btn--danger"
                            onClick={() => setPendingDelete(property)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Property?"
        message={
          pendingDelete
            ? `This will permanently delete "${pendingDelete.title}" and all of its uploaded images.`
            : ''
        }
        confirmLabel="Delete Property"
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
