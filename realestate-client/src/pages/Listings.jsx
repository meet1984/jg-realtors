import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/FeedbackStates'
import { PropertyCard } from '../components/PropertyCard'
import { Reveal } from '../components/motion/Reveal'
import { publicApi } from '../services/publicApi'
import { PROPERTY_TYPE_LABELS } from '../utils/formatters'

const PAGE_SIZE = 9

export function Listings({ onCursorChange }) {
  const [searchParams, setSearchParams] = useSearchParams()

  const q = searchParams.get('q') || ''
  const type = searchParams.get('type') || ''
  const purpose = searchParams.get('purpose') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const sort = searchParams.get('sort') || 'newest'
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)

  const [draftQ, setDraftQ] = useState(null)
  const searchInput = draftQ ?? q
  const [properties, setProperties] = useState([])
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    publicApi
      .listProperties({
        q: q || undefined,
        type: type || undefined,
        purpose: purpose || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort,
        page,
        limit: PAGE_SIZE,
      })
      .then((res) => {
        if (!active) return
        setProperties(res.data || [])
        setMeta(res.meta || { page: 1, total: 0, totalPages: 1 })
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load properties.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [q, type, purpose, minPrice, maxPrice, sort, page, reloadKey])

  const updateParams = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value === '' || value === undefined || value === null) {
        next.delete(key)
      } else {
        next.set(key, String(value))
      }
    }
    if (resetPage) next.delete('page')
    setLoading(true)
    setError('')
    setSearchParams(next)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const nextQ = searchInput.trim()
    setDraftQ(null)
    updateParams({ q: nextQ })
  }

  const handleClear = () => {
    setDraftQ(null)
    setLoading(true)
    setError('')
    setSearchParams({})
  }

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadKey((k) => k + 1)
  }

  const hasFilters = Boolean(q || type || purpose || minPrice || maxPrice || sort !== 'newest')

  const startItem = meta.total === 0 ? 0 : (meta.page - 1) * PAGE_SIZE + 1
  const endItem = Math.min(meta.total, meta.page * PAGE_SIZE)

  return (
    <div className="page-offset">
      <section className="page-hero" aria-labelledby="listings-page-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">Listings</span>
              All Properties
            </p>
            <h1 id="listings-page-title" className="page-hero__title">
              Published Residences.
            </h1>
            <p className="page-hero__subtitle">
              Search by locality or city, refine by property type, purpose, and
              budget in INR, and inspect complete photo dossiers.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="listings-section" aria-label="Property search and results">
        <div className="container">
          {/* Filter & Search Toolbar */}
          <form
            className="filter-panel"
            onSubmit={handleSearchSubmit}
            aria-label="Filter properties"
          >
            <div className="filter-panel__search-row">
              <div className="form-field filter-panel__search">
                <label htmlFor="filter-q" className="form-field__label">
                  Locality, City, or Title
                </label>
                <input
                  id="filter-q"
                  type="search"
                  className="form-field__input"
                  placeholder="e.g. Chattarpur, Gurugram, Assagao"
                  value={searchInput}
                  onChange={(e) => setDraftQ(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary filter-panel__submit">
                Search
              </button>
            </div>

            <div className="filter-panel__grid">
              <div className="form-field">
                <label htmlFor="filter-purpose" className="form-field__label">
                  Purpose
                </label>
                <select
                  id="filter-purpose"
                  className="form-field__input"
                  value={purpose}
                  onChange={(e) => updateParams({ purpose: e.target.value })}
                >
                  <option value="">All</option>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="filter-type" className="form-field__label">
                  Type
                </label>
                <select
                  id="filter-type"
                  className="form-field__input"
                  value={type}
                  onChange={(e) => updateParams({ type: e.target.value })}
                >
                  <option value="">All Types</option>
                  {Object.entries(PROPERTY_TYPE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="filter-min" className="form-field__label">
                  Min Budget (INR)
                </label>
                <input
                  id="filter-min"
                  type="number"
                  min="0"
                  step="100000"
                  placeholder="0"
                  className="form-field__input tabular-nums"
                  value={minPrice}
                  onChange={(e) => updateParams({ minPrice: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="filter-max" className="form-field__label">
                  Max Budget (INR)
                </label>
                <input
                  id="filter-max"
                  type="number"
                  min="0"
                  step="100000"
                  placeholder="No limit"
                  className="form-field__input tabular-nums"
                  value={maxPrice}
                  onChange={(e) => updateParams({ maxPrice: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="filter-sort" className="form-field__label">
                  Sort By
                </label>
                <select
                  id="filter-sort"
                  className="form-field__input"
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="area_desc">Area: Largest First</option>
                </select>
              </div>
            </div>

            <div className="filter-panel__footer">
              <p className="showcase__count tabular-nums">
                {loading
                  ? 'Searching residences…'
                  : meta.total > 0
                    ? `Showing ${startItem}–${endItem} of ${meta.total} published residence${meta.total === 1 ? '' : 's'}`
                    : '0 matching residences'}
              </p>

              {hasFilters ? (
                <button
                  type="button"
                  className="admin-text-link"
                  onClick={handleClear}
                >
                  Clear All Filters
                </button>
              ) : null}
            </div>
          </form>

          {/* Results */}
          {loading ? (
            <LoadingState message="Loading published properties…" />
          ) : error ? (
            <ErrorState message={error} onRetry={handleRetry} />
          ) : properties.length === 0 ? (
            <EmptyState
              title="No matching properties"
              description={
                hasFilters
                  ? 'Try broadening your locality search or budget range.'
                  : 'No properties have been published yet. Check back soon.'
              }
              action={
                hasFilters ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleClear}
                  >
                    Clear Filters
                  </button>
                ) : null
              }
            />
          ) : (
            <>
              <div className="property-grid-3">
                {properties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    variant="grid"
                    onCursorChange={onCursorChange}
                  />
                ))}
              </div>

              {meta.totalPages > 1 ? (
                <nav
                  className="pagination"
                  aria-label="Listings pagination"
                >
                  <button
                    type="button"
                    className="pagination__btn"
                    disabled={meta.page <= 1}
                    onClick={() =>
                      updateParams({ page: meta.page - 1 }, false)
                    }
                  >
                    &larr; Prev
                  </button>

                  <div className="pagination__pages">
                    {Array.from(
                      { length: meta.totalPages },
                      (_, i) => i + 1,
                    ).map((num) => (
                      <button
                        key={num}
                        type="button"
                        aria-current={num === meta.page ? 'page' : undefined}
                        className={`pagination__btn tabular-nums${
                          num === meta.page ? ' pagination__btn--active' : ''
                        }`}
                        onClick={() => updateParams({ page: num }, false)}
                      >
                        {num}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="pagination__btn"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() =>
                      updateParams({ page: meta.page + 1 }, false)
                    }
                  >
                    Next &rarr;
                  </button>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
