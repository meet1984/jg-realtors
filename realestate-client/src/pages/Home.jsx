import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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

export function Home({ onCursorChange }) {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    publicApi
      .listProperties({ featured: 'true', limit: 3 })
      .then((res) => {
        if (active) {
          setFeatured(res.data || [])
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load featured listings.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const [featureProperty, leftVertical, rightVertical] = featured

  return (
    <>
      <Hero featuredProperty={featureProperty || null} />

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
                View All Listings
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </Reveal>
          </div>

          {loading ? (
            <LoadingState message="Loading featured properties…" />
          ) : error ? (
            <ErrorState
              message={error}
              onRetry={() => {
                setLoading(true)
                setError('')
                setReloadKey((k) => k + 1)
              }}
            />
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

      <EditorialPhilosophy compact />

      <section className="contact-band" aria-labelledby="contact-band-heading">
        <div className="container">
          <div className="contact-band__inner">
            <Reveal className="contact-band__copy" y={22}>
              <p className="section-label">
                <span className="section-label__index">03</span>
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
