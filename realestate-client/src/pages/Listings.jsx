import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ListingDetailView } from '../components/ListingDetailView'
import { PropertyCard } from '../components/PropertyCard'
import { Reveal } from '../components/motion/Reveal'
import { useSmoothScroll } from '../components/motion/scrollContext'
import { PROPERTIES } from '../data/properties'

export function Listings({ onCursorChange }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const detailHeadingRef = useRef(null)
  const { scrollToTarget } = useSmoothScroll()

  const queryPropertyId = searchParams.get('property')
  const matchedProperty = PROPERTIES.find((item) => item.id === queryPropertyId)
  const selectedProperty = matchedProperty ?? PROPERTIES[0]
  const [featureProperty, leftVertical, rightVertical] = PROPERTIES

  useEffect(() => {
    if (!queryPropertyId || !matchedProperty) return undefined
    const timerId = window.setTimeout(() => {
      scrollToTarget('#listing-detail', {
        offset: -84,
        onComplete: () => {
          detailHeadingRef.current?.focus({ preventScroll: true })
        },
      })
    }, 60)
    return () => window.clearTimeout(timerId)
  }, [queryPropertyId, matchedProperty, scrollToTarget])

  const handleSelectProperty = (propertyId, shouldScroll = true) => {
    setSearchParams({ property: propertyId }, { replace: true })
    if (shouldScroll) {
      scrollToTarget('#listing-detail', {
        offset: -84,
        onComplete: () => {
          detailHeadingRef.current?.focus({ preventScroll: true })
        },
      })
    }
  }

  return (
    <div className="page-offset">
      <section className="page-hero" aria-labelledby="listings-page-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">Listings</span>
              0{PROPERTIES.length} Private Residences
            </p>
            <h1 id="listings-page-title" className="page-hero__title">
              All Residences in the Collection.
            </h1>
            <p className="page-hero__subtitle">
              Select any property below to inspect its complete photographic
              dossier, specifications, and private viewing schedule.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        id="residences"
        className="showcase"
        aria-labelledby="all-properties-heading"
      >
        <div className="container">
          <div className="showcase__header">
            <Reveal className="showcase__rail" y={18}>
              <p className="section-label">
                <span className="section-label__index">01</span>
                Portfolio
              </p>
              <div className="section-rule" aria-hidden="true" />
            </Reveal>

            <Reveal delay={0.1} y={24} className="showcase__intro">
              <h2 id="all-properties-heading" className="showcase__heading">
                New Delhi, Gurugram &amp; North Goa
              </h2>
              <p className="showcase__count tabular-nums">
                0{PROPERTIES.length} Available Dossiers
              </p>
            </Reveal>
          </div>

          {featureProperty ? (
            <Reveal delay={0.08} y={32}>
              <PropertyCard
                property={featureProperty}
                variant="feature"
                isActive={selectedProperty.id === featureProperty.id}
                onSelect={(id) => handleSelectProperty(id, true)}
                onCursorChange={onCursorChange}
              />
            </Reveal>
          ) : null}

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
                      isActive={selectedProperty.id === property.id}
                      onSelect={(id) => handleSelectProperty(id, true)}
                      onCursorChange={onCursorChange}
                    />
                  </Reveal>
                )
              })}
          </div>
        </div>
      </section>

      <ListingDetailView
        key={selectedProperty.id}
        properties={PROPERTIES}
        property={selectedProperty}
        onSelectProperty={handleSelectProperty}
        headingRef={detailHeadingRef}
      />
    </div>
  )
}
