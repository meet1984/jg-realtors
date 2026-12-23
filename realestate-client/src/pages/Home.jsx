import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EditorialPhilosophy } from '../components/EditorialPhilosophy'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/FeedbackStates'
import { Hero } from '../components/Hero'
import { PropertyCard } from '../components/PropertyCard'
import { Reveal } from '../components/motion/Reveal'
import { publicApi } from '../services/publicApi'
import { PROPERTY_TYPE_LABELS } from '../utils/formatters'

const BUDGET_OPTIONS = [
  { value: '', label: 'Any Budget' },
  { value: '5000000', label: 'Up to ₹50 L' },
  { value: '10000000', label: 'Up to ₹1 Cr' },
  { value: '50000000', label: 'Up to ₹5 Cr' },
  { value: '100000000', label: 'Up to ₹10 Cr' },
  { value: '200000000', label: 'Up to ₹20 Cr' },
  { value: '500000000', label: 'Up to ₹50 Cr' },
]

export function Home({ onCursorChange }) {
  const navigate = useNavigate()

  const [searchForm, setSearchForm] = useState({
    q: '',
    purpose: '',
    type: '',
    maxPrice: '',
  })

  const [featured, setFeatured] = useState([])
  const [latest, setLatest] = useState([])
  const [typeCounts, setTypeCounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    Promise.all([
      publicApi.listProperties({ featured: 'true', limit: 3 }),
      publicApi.listProperties({ sort: 'newest', limit: 3 }),
      publicApi.getPropertyTypes(),
    ])
      .then(([featuredRes, latestRes, typesRes]) => {
        if (!active) return
        setFeatured(featuredRes.data || [])
        setLatest(latestRes.data || [])
        setTypeCounts(typesRes.data || [])
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load properties right now.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const handleSearchChange = (event) => {
    const { name, value } = event.target
    setSearchForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (searchForm.q.trim()) params.set('q', searchForm.q.trim())
    if (searchForm.purpose) params.set('purpose', searchForm.purpose)
    if (searchForm.type) params.set('type', searchForm.type)
    if (searchForm.maxPrice) params.set('maxPrice', searchForm.maxPrice)
    const query = params.toString()
    navigate(query ? `/listings?${query}` : '/listings')
  }

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadKey((k) => k + 1)
  }

  const [featureProperty, leftVertical, rightVertical] = featured

  return (
    <>
      <Hero featuredProperty={featureProperty || latest[0] || null}>
        <form
          className="hero-search"
          onSubmit={handleSearchSubmit}
          aria-label="Search properties"
        >
          <div className="hero-search__field hero-search__field--wide">
            <label htmlFor="hero-q" className="hero-search__label">
              Locality or City
            </label>
            <input
              id="hero-q"
              name="q"
              type="search"
              placeholder="e.g. Chattarpur, Gurugram, Goa"
              className="hero-search__input"
              value={searchForm.q}
              onChange={handleSearchChange}
            />
          </div>

          <div className="hero-search__field">
            <label htmlFor="hero-purpose" className="hero-search__label">
              Purpose
            </label>
            <select
              id="hero-purpose"
              name="purpose"
              className="hero-search__input"
              value={searchForm.purpose}
              onChange={handleSearchChange}
            >
              <option value="">Buy or Rent</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>

          <div className="hero-search__field">
            <label htmlFor="hero-type" className="hero-search__label">
              Type
            </label>
            <select
              id="hero-type"
              name="type"
              className="hero-search__input"
              value={searchForm.type}
              onChange={handleSearchChange}
            >
              <option value="">All Types</option>
              {Object.entries(PROPERTY_TYPE_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="hero-search__field">
            <label htmlFor="hero-budget" className="hero-search__label">
              Max Budget
            </label>
            <select
              id="hero-budget"
              name="maxPrice"
              className="hero-search__input tabular-nums"
              value={searchForm.maxPrice}
              onChange={handleSearchChange}
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt.value || 'any'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary hero-search__submit">
            Search
          </button>
        </form>
      </Hero>

      {/* 01 Featured Properties */}
      <section className="showcase" aria-labelledby="featured-heading">
        <div className="container">
          <div className="showcase__header">
            <Reveal className="showcase__rail" y={18}>
              <p className="section-label">
                <span className="section-label__index">01</span>
                Featured
              </p>
              <div className="section-rule" aria-hidden="true" />
            </Reveal>

            <Reveal delay={0.1} y={24} className="showcase__intro">
              <h2 id="featured-heading" className="showcase__heading">
                Featured Residences
              </h2>
              <Link to="/listings" className="vertical-card__cta">
                View All Properties
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </Reveal>
          </div>

          {loading ? (
            <LoadingState message="Loading featured properties…" />
          ) : error ? (
            <ErrorState message={error} onRetry={handleRetry} />
          ) : featured.length === 0 ? (
            <EmptyState
              title="No featured properties yet"
              description="Properties marked as Featured in the Admin Panel will appear here."
              action={
                <Link to="/listings" className="btn-secondary">
                  Browse All Properties
                </Link>
              }
            />
          ) : (
            <>
              {featureProperty ? (
                <Reveal delay={0.08} y={32}>
                  <PropertyCard
                    property={featureProperty}
                    variant="feature"
                    onCursorChange={onCursorChange}
                  />
                </Reveal>
              ) : null}

              {leftVertical || rightVertical ? (
                <div className="showcase__staggered">
                  {[leftVertical, rightVertical]
                    .filter(Boolean)
                    .map((property, idx) => {
                      const isOffset = idx === 1
                      return (
                        <Reveal
                          key={property.id}
                          className={
                            isOffset
                              ? 'vertical-card-slot vertical-card-slot--offset'
                              : 'vertical-card-slot vertical-card-slot--primary'
                          }
                          delay={isOffset ? 0.16 : 0.04}
                          y={isOffset ? 40 : 30}
                        >
                          <PropertyCard
                            property={property}
                            variant="vertical"
                            offset={isOffset}
                            onCursorChange={onCursorChange}
                          />
                        </Reveal>
                      )
                    })}
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      {/* 02 Latest Properties */}
      <section className="latest-section" aria-labelledby="latest-heading">
        <div className="container">
          <div className="showcase__header">
            <Reveal className="showcase__rail" y={18}>
              <p className="section-label">
                <span className="section-label__index">02</span>
                Latest
              </p>
              <div className="section-rule" aria-hidden="true" />
            </Reveal>

            <Reveal delay={0.1} y={24} className="showcase__intro">
              <h2 id="latest-heading" className="showcase__heading">
                Latest Additions
              </h2>
              <Link to="/listings?sort=newest" className="vertical-card__cta">
                See Newest First
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </Reveal>
          </div>

          {loading ? (
            <LoadingState message="Loading latest properties…" />
          ) : error ? (
            <ErrorState message={error} onRetry={handleRetry} />
          ) : latest.length === 0 ? (
            <EmptyState
              title="No published properties yet"
              description="Publish a listing from the Admin Panel to showcase it here."
            />
          ) : (
            <div className="property-grid-3">
              {latest.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  variant="grid"
                  onCursorChange={onCursorChange}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 03 Browse by Type */}
      <section className="types-section" aria-labelledby="types-heading">
        <div className="container">
          <div className="showcase__header">
            <Reveal className="showcase__rail" y={18}>
              <p className="section-label">
                <span className="section-label__index">03</span>
                Categories
              </p>
              <div className="section-rule" aria-hidden="true" />
            </Reveal>

            <Reveal delay={0.1} y={24} className="showcase__intro">
              <h2 id="types-heading" className="showcase__heading">
                Browse by Type
              </h2>
            </Reveal>
          </div>

          {loading ? (
            <LoadingState message="Loading property categories…" />
          ) : (
            <div className="types-grid">
              {Object.entries(PROPERTY_TYPE_LABELS).map(([key, label]) => {
                const entry = typeCounts.find((item) => item.type === key)
                const count = entry ? entry.count : 0
                return (
                  <Link
                    key={key}
                    to={`/listings?type=${key}`}
                    className="type-card"
                  >
                    <span className="type-card__label">{label}</span>
                    <span className="type-card__count tabular-nums">
                      {count} {count === 1 ? 'listing' : 'listings'}
                    </span>
                    <span className="type-card__arrow" aria-hidden="true">
                      &rarr;
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <EditorialPhilosophy compact />

      {/* Contact Band */}
      <section className="contact-band" aria-labelledby="contact-band-heading">
        <div className="container">
          <div className="contact-band__inner">
            <Reveal className="contact-band__copy" y={22}>
              <p className="section-label">
                <span className="section-label__index">04</span>
                Private Inquiries
              </p>
              <h2 id="contact-band-heading" className="contact-band__heading">
                Arrange a private viewing or speak with us directly.
              </h2>
            </Reveal>

            <Reveal delay={0.12} y={18} className="contact-band__actions">
              <Link to="/contact" className="btn-primary">
                Contact Us
              </Link>
              <Link to="/listings" className="btn-secondary">
                Browse Listings
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
