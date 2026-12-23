import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EnquiryForm } from '../components/EnquiryForm'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/FeedbackStates'
import { ParallaxImage } from '../components/motion/ParallaxImage'
import { Reveal } from '../components/motion/Reveal'
import { publicApi } from '../services/publicApi'
import {
  formatArea,
  formatInrPrice,
  formatPropertyStatus,
  formatPropertyType,
  resolveImageUrl,
} from '../utils/formatters'

export function PropertyDetail() {
  const { id } = useParams()
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    publicApi
      .getProperty(id)
      .then((res) => {
        if (!active) return
        setProperty(res.data)
        setError('')
        setNotFound(false)
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 404) {
          setNotFound(true)
        } else {
          setError(err.message || 'Unable to load this property.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setNotFound(false)
    setReloadKey((k) => k + 1)
  }

  return (
    <div className="page-offset">
      <section className="detail-section" aria-label="Property detail">
        <div className="container">
          <div className="detail-topbar">
            <Link to="/listings" className="admin-text-link">
              &larr; Back to All Properties
            </Link>
            {property ? (
              <p className="section-label">
                {formatPropertyType(property.propertyType)} &middot;{' '}
                {property.city}
              </p>
            ) : null}
          </div>

          {loading ? (
            <LoadingState message="Loading residence dossier…" />
          ) : notFound ? (
            <EmptyState
              title="Property not found"
              description="This listing may have been removed or is no longer published."
              action={
                <Link to="/listings" className="btn-primary">
                  Browse All Properties
                </Link>
              }
            />
          ) : error ? (
            <ErrorState message={error} onRetry={handleRetry} />
          ) : property ? (
            <>
              <a href="#property-enquiry" className="detail-mobile-jump">
                Skip to Specs &amp; Enquiry &darr;
              </a>

              <div className="detail-split">
                {/* Left Panel (50%): Vertical Scrolling Photo Gallery */}
                <div
                  className="detail-gallery"
                  aria-label={`${property.title} photo gallery`}
                >
                  {property.images.length === 0 ? (
                    <div className="property-card__placeholder detail-gallery__empty">
                      <span>No photos uploaded yet</span>
                    </div>
                  ) : (
                    property.images.map((image, index) => {
                      const aspect = index % 2 === 0 ? '4 / 3' : '4 / 5'
                      return (
                        <Reveal
                          key={image.id}
                          delay={index === 0 ? 0.04 : 0.08}
                          y={26}
                        >
                          <figure className="detail-gallery__item">
                            <div
                              className="detail-gallery__frame"
                              style={{ aspectRatio: aspect }}
                            >
                              <ParallaxImage
                                src={resolveImageUrl(image.filePath)}
                                alt={`${property.title} — photo ${index + 1}`}
                                frameClassName="detail-gallery__parallax"
                                className="detail-gallery__img"
                                range={20}
                                scale={1.1}
                                style={{ aspectRatio: aspect }}
                              />
                            </div>
                            <figcaption className="detail-gallery__caption">
                              <span className="detail-gallery__plate tabular-nums">
                                Plate {String(index + 1).padStart(2, '0')} /{' '}
                                {String(property.images.length).padStart(2, '0')}
                              </span>
                              <span>
                                {image.isCover ? 'Cover Photograph' : property.locality}
                              </span>
                            </figcaption>
                          </figure>
                        </Reveal>
                      )
                    })
                  )}
                </div>

                {/* Right Panel (50%, Sticky): Specs, Description, Amenities & Enquiry */}
                <aside id="property-enquiry" className="detail-panel-wrap">
                  <div className="detail-panel">
                    <div className="detail-panel__header">
                      <div className="detail-panel__top-row">
                        <p className="property-card__location">
                          {property.locality}, {property.city}
                        </p>
                        <div className="property-card__badges">
                          <span className="status-pill">
                            {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
                          </span>
                          <span
                            className={`status-pill status-pill--${property.status}`}
                          >
                            {formatPropertyStatus(property.status)}
                          </span>
                        </div>
                      </div>

                      <h1 className="detail-panel__title">{property.title}</h1>

                      <p className="detail-panel__price tabular-nums">
                        {formatInrPrice(property.priceInr, property.purpose)}
                      </p>
                    </div>

                    <dl
                      className="detail-specs"
                      aria-label="Property specifications"
                    >
                      <div className="detail-specs__cell">
                        <dt className="spec-item__label">Bedrooms</dt>
                        <dd className="detail-specs__value tabular-nums">
                          {property.bedrooms > 0 ? property.bedrooms : '—'}
                        </dd>
                      </div>
                      <div className="detail-specs__cell">
                        <dt className="spec-item__label">Bathrooms</dt>
                        <dd className="detail-specs__value tabular-nums">
                          {property.bathrooms > 0 ? property.bathrooms : '—'}
                        </dd>
                      </div>
                      <div className="detail-specs__cell">
                        <dt className="spec-item__label">Built Area</dt>
                        <dd className="detail-specs__value tabular-nums">
                          {formatArea(property.areaSqft)}
                        </dd>
                      </div>
                      <div className="detail-specs__cell">
                        <dt className="spec-item__label">Property Type</dt>
                        <dd className="detail-specs__value">
                          {formatPropertyType(property.propertyType)}
                        </dd>
                      </div>
                    </dl>

                    <div className="detail-description">
                      <p className="spec-item__label">About this Property</p>
                      <p className="detail-panel__tagline">
                        {property.description}
                      </p>
                    </div>

                    {property.amenities.length > 0 ? (
                      <div className="detail-amenities">
                        <p className="spec-item__label">Amenities</p>
                        <ul className="detail-amenities__list">
                          {property.amenities.map((amenity) => (
                            <li key={amenity} className="detail-amenity-pill">
                              {amenity}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <EnquiryForm
                      key={property.id}
                      idPrefix="detail-enquiry"
                      propertyId={property.id}
                      propertyTitle={property.title}
                      source="property_detail"
                      heading="Enquire About This Residence"
                    />

                    <Link
                      to={`/contact?property=${property.id}`}
                      className="btn-secondary"
                    >
                      Open Full Contact Page
                    </Link>
                  </div>
                </aside>
              </div>
            </>
          ) : null}
        </div>
      </section>
    </div>
  )
}
