import { Link } from 'react-router-dom'
import {
  formatArea,
  formatInrPrice,
  formatPropertyStatus,
  formatPropertyType,
  resolveImageUrl,
} from '../utils/formatters'
import { ParallaxImage } from './motion/ParallaxImage'

function buildSummarySpecs(property) {
  const parts = []
  if (property.bedrooms > 0) {
    parts.push(`${property.bedrooms} Bed${property.bedrooms === 1 ? '' : 's'}`)
  }
  if (property.bathrooms > 0) {
    parts.push(
      `${property.bathrooms} Bath${property.bathrooms === 1 ? '' : 's'}`,
    )
  }
  if (property.areaSqft > 0) {
    parts.push(formatArea(property.areaSqft))
  }
  parts.push(formatPropertyType(property.propertyType))
  return parts.join(' · ')
}

function truncateText(text, max = 140) {
  const clean = String(text || '').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max).trim()}…`
}

export function PropertyCard({
  property,
  variant = 'grid',
  offset = false,
  onCursorChange,
}) {
  const detailPath = `/listings/${property.id}`
  const coverUrl = resolveImageUrl(property.coverImage?.filePath)
  const priceLabel = formatInrPrice(property.priceInr, property.purpose)
  const specsLine = buildSummarySpecs(property)
  const locationLine = `${property.locality}, ${property.city}`
  const excerpt = truncateText(property.description, variant === 'feature' ? 180 : 120)

  const handleCardEnter = (event) => {
    if (event.pointerType === 'mouse') {
      onCursorChange?.(true)
    }
  }

  const handleCardLeave = () => {
    onCursorChange?.(false)
  }

  const handleNavigate = () => {
    onCursorChange?.(false)
  }

  const renderMedia = (frameClassName, imgClassName, range) => {
    if (!coverUrl) {
      return (
        <div
          className={`property-card__placeholder ${frameClassName}`}
          aria-hidden="true"
        >
          <span>{formatPropertyType(property.propertyType)}</span>
        </div>
      )
    }

    return (
      <ParallaxImage
        src={coverUrl}
        alt={property.title}
        frameClassName={frameClassName}
        className={imgClassName}
        range={range}
        scale={1.12}
      />
    )
  }

  if (variant === 'feature') {
    return (
      <article
        className="feature-card property-card--cursor"
        onPointerEnter={handleCardEnter}
        onPointerLeave={handleCardLeave}
      >
        <Link
          to={detailPath}
          className="feature-card__media-btn"
          aria-label={`View ${property.title}`}
          onClick={handleNavigate}
        >
          {renderMedia('feature-card__media', 'feature-card__img', 34)}
        </Link>

        <div className="feature-card__body">
          <div className="feature-card__meta-top">
            <div className="property-card__badges">
              <span className="status-pill">
                {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
              </span>
              <span className={`status-pill status-pill--${property.status}`}>
                {formatPropertyStatus(property.status)}
              </span>
            </div>
            <span className="property-card__price tabular-nums">
              {priceLabel}
            </span>
          </div>

          <div className="feature-card__copy">
            <p className="property-card__location">{locationLine}</p>
            <h3 className="feature-card__title">
              <Link
                to={detailPath}
                className="property-card__title-btn"
                onClick={handleNavigate}
              >
                {property.title}
              </Link>
            </h3>
            <p className="feature-card__tagline">{excerpt}</p>
          </div>

          <dl className="feature-card__specs">
            <div className="feature-card__spec-item">
              <dt className="spec-item__label">Bedrooms</dt>
              <dd className="spec-item__value tabular-nums">
                {property.bedrooms > 0 ? property.bedrooms : '—'}
              </dd>
            </div>
            <div className="feature-card__spec-item">
              <dt className="spec-item__label">Bathrooms</dt>
              <dd className="spec-item__value tabular-nums">
                {property.bathrooms > 0 ? property.bathrooms : '—'}
              </dd>
            </div>
            <div className="feature-card__spec-item">
              <dt className="spec-item__label">Built Area</dt>
              <dd className="spec-item__value tabular-nums">
                {formatArea(property.areaSqft)}
              </dd>
            </div>
            <div className="feature-card__spec-item">
              <dt className="spec-item__label">Type</dt>
              <dd className="spec-item__value">
                {formatPropertyType(property.propertyType)}
              </dd>
            </div>
          </dl>

          <div className="feature-card__footer">
            <Link
              to={detailPath}
              className="btn-secondary"
              onClick={handleNavigate}
            >
              View Residence
            </Link>
          </div>
        </div>
      </article>
    )
  }

  const isVertical = variant === 'vertical'
  const mediaFrameClass = isVertical
    ? `vertical-card__media ${
        offset ? 'vertical-card__media--portrait' : 'vertical-card__media--tall'
      }`
    : 'grid-card__media'

  return (
    <article
      className="vertical-card property-card--cursor"
      onPointerEnter={handleCardEnter}
      onPointerLeave={handleCardLeave}
    >
      <Link
        to={detailPath}
        className="vertical-card__media-btn"
        aria-label={`View ${property.title}`}
        onClick={handleNavigate}
      >
        {renderMedia(mediaFrameClass, 'vertical-card__img', offset ? 30 : 20)}
      </Link>

      <div className="vertical-card__body">
        <div className="vertical-card__meta-top">
          <div className="property-card__badges">
            <span className="status-pill">
              {property.purpose === 'rent' ? 'Rent' : 'Sale'}
            </span>
            <span className={`status-pill status-pill--${property.status}`}>
              {formatPropertyStatus(property.status)}
            </span>
          </div>
          <span className="property-card__price tabular-nums">
            {priceLabel}
          </span>
        </div>

        <p className="property-card__location">{locationLine}</p>

        <h3 className="vertical-card__title">
          <Link
            to={detailPath}
            className="property-card__title-btn"
            onClick={handleNavigate}
          >
            {property.title}
          </Link>
        </h3>

        <p className="vertical-card__tagline">{excerpt}</p>

        <p className="vertical-card__specs tabular-nums">{specsLine}</p>

        <Link
          to={detailPath}
          className="vertical-card__cta"
          onClick={handleNavigate}
        >
          View Details
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </article>
  )
}
