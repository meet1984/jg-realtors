import { useEffect, useState } from 'react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../components/FeedbackStates'
import { adminApi } from '../../services/adminApi'
import { formatShortDate } from '../../utils/formatters'

export function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const loadEnquiries = () => {
    setLoading(true)
    setError('')
    setReloadKey((k) => k + 1)
  }

  useEffect(() => {
    let active = true
    adminApi
      .listEnquiries({
        status: statusFilter || undefined,
        limit: 50,
      })
      .then((res) => {
        if (active) {
          setEnquiries(res.data || [])
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load enquiries.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [statusFilter, reloadKey])

  const handleToggleStatus = async (enquiry) => {
    const nextStatus = enquiry.status === 'new' ? 'contacted' : 'new'
    setUpdatingId(enquiry.id)
    setActionError('')
    try {
      await adminApi.updateEnquiryStatus(enquiry.id, nextStatus)
      setEnquiries((prev) =>
        prev
          .map((item) =>
            item.id === enquiry.id ? { ...item, status: nextStatus } : item,
          )
          .filter((item) => !statusFilter || item.status === statusFilter),
      )
    } catch (err) {
      setActionError(err.message || 'Could not update enquiry status.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    setActionError('')
    try {
      await adminApi.deleteEnquiry(pendingDelete.id)
      setEnquiries((prev) =>
        prev.filter((item) => item.id !== pendingDelete.id),
      )
      setPendingDelete(null)
    } catch (err) {
      setActionError(err.message || 'Could not delete enquiry.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <p className="section-label">Inbox</p>
          <h1 className="admin-page__title">Enquiries</h1>
        </div>

        <div className="admin-filter-pills" role="group" aria-label="Filter enquiries">
          {[
            { value: '', label: 'All' },
            { value: 'new', label: 'New' },
            { value: 'contacted', label: 'Contacted' },
          ].map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              aria-pressed={statusFilter === tab.value}
              className={`admin-pill-btn${
                statusFilter === tab.value ? ' admin-pill-btn--active' : ''
              }`}
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {actionError ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {actionError}
        </div>
      ) : null}

      {loading ? (
        <LoadingState message="Loading enquiries…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadEnquiries} />
      ) : enquiries.length === 0 ? (
        <EmptyState
          title="No enquiries found"
          description={
            statusFilter
              ? `No enquiries currently marked as "${statusFilter}".`
              : 'New visitor enquiries will appear here.'
          }
        />
      ) : (
        <div className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Visitor</th>
                  <th>Property</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((item) => (
                  <tr key={item.id}>
                    <td className="tabular-nums">
                      {formatShortDate(item.createdAt)}
                      {item.preferredDate ? (
                        <span className="admin-cell-sub">
                          Prefers {formatShortDate(item.preferredDate)}
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <strong>{item.name}</strong>
                      <span className="admin-cell-sub">{item.phone}</span>
                      {item.email ? (
                        <span className="admin-cell-sub">{item.email}</span>
                      ) : null}
                    </td>
                    <td>
                      {item.property?.title ||
                        item.propertyTitleSnapshot ||
                        'General Inquiry'}
                    </td>
                    <td className="admin-message-cell">
                      {item.message || '—'}
                    </td>
                    <td>
                      <span
                        className={`status-pill status-pill--${item.status}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-action-btn"
                          disabled={updatingId === item.id}
                          onClick={() => handleToggleStatus(item)}
                        >
                          {item.status === 'new'
                            ? 'Mark Contacted'
                            : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          className="admin-action-btn admin-action-btn--danger"
                          onClick={() => setPendingDelete(item)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Enquiry?"
        message={
          pendingDelete
            ? `Remove the enquiry from "${pendingDelete.name}" permanently?`
            : ''
        }
        confirmLabel="Delete Enquiry"
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
