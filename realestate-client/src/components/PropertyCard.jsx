import { Link } from 'react-router-dom'
import { ParallaxImage } from './motion/ParallaxImage'

export function PropertyCard({
  property,
  variant = 'vertical',
  offset = false,
  isActive = false,
  to,
  onSelect,
  onCursorChange,
}) {
  const handleCardEnter = (event) => {
    if (event.pointerType === 'mouse') {
      onCursorChange?.(true)
    }
  }

  const handleCardLeave = () => {
    onCursorChange?.(false)
  }

  const handleAction = () => {
    onCursorChange?.(false)
    onSelect?.(property.id)
  }

  const renderMediaTrigger = (className, mediaNode, label) => {
    if (to) {
      return (
        <Link
          to={to}
          className={className}
          aria-label={label}
          onClick={() => onCursorChange?.(false)}
        >
          {mediaNode}
        </Link>
      )
    }

    return (
      <button
        type="button"
        className={className}
        onClick={handleAction}
        aria-label={label}
      >
        {mediaNode}
      </button>
    )
  }

  const renderTitleTrigger = () => {
    if (to) {
      return (
        <Link
          to={to}
          className="property-card__title-btn"
          onClick={() => onCursorChange?.(false)}
        >
          {property.name}
        </Link>
      )
    }

    return (
      <button
        type="button"
        className="property-card__title-btn"
        onClick={handleAction}
      >
        {property.name}
      </button>
    )
  }

  if (variant === 'feature') {
    return (
      <article
        className={`feature-card property-card--cursor${
          isActive ? ' feature-card--active' : ''
        }`}
        onPointerEnter={handleCardEnter}
        onPointerLeave={handleCardLeave}
      >
        {renderMediaTrigger(
          'feature-card__media-btn',
          <ParallaxImage
            src={property.cardImage.url}
            alt={property.cardImage.alt}
            frameClassName="feature-card__media"
            className="feature-card__img"
            range={34}
            scale={1.12}
          />,
          `Inspect ${property.name}`,
        )}

        <div className="feature-card__body">
          <div className="feature-card__meta-top">
            <span className="property-card__index">
              {property.index} &middot; Feature Residence
            </span>
            <span className="property-card__price tabular-nums">
              {property.price}
            </span>
          </div>

          <div className="feature-card__copy">
            <p className="property-card__location">{property.location}</p>
            <h3 className="feature-card__title">{renderTitleTrigger()}</h3>
            <p className="feature-card__tagline">{property.tagline}</p>
          </div>

          <dl className="feature-card__specs">
            {property.specGrid.map((spec) => (
              <div key={spec.label} className="feature-card__spec-item">
                <dt className="spec-item__label">{spec.label}</dt>
                <dd className="spec-item__value tabular-nums">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="feature-card__footer">
            {to ? (
              <Link
                to={to}
                className="btn-secondary"
                onClick={() => onCursorChange?.(false)}
              >
                Inspect Residence
              </Link>
            ) : (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleAction}
                aria-pressed={isActive}
              >
                {isActive ? 'Viewing Residence Dossier' : 'Inspect Residence'}
              </button>
            )}
          </div>
        </div>
      </article>
    )
  }

  return (
    <article
      className={`vertical-card property-card--cursor${
        isActive ? ' vertical-card--active' : ''
      }`}
      onPointerEnter={handleCardEnter}
      onPointerLeave={handleCardLeave}
    >
      {renderMediaTrigger(
        'vertical-card__media-btn',
        <ParallaxImage
          src={property.cardImage.url}
          alt={property.cardImage.alt}
          frameClassName={`vertical-card__media ${
            offset
              ? 'vertical-card__media--portrait'
              : 'vertical-card__media--tall'
          }`}
          className="vertical-card__img"
          range={offset ? 32 : 24}
          scale={1.12}
        />,
        `Inspect ${property.name}`,
      )}

      <div className="vertical-card__body">
        <div className="vertical-card__meta-top">
          <span className="property-card__index">{property.index}</span>
          <span className="property-card__price tabular-nums">
            {property.price}
          </span>
        </div>

        <p className="property-card__location">{property.location}</p>

        <h3 className="vertical-card__title">{renderTitleTrigger()}</h3>

        <p className="vertical-card__tagline">{property.tagline}</p>

        <p className="vertical-card__specs tabular-nums">{property.specs}</p>

        {to ? (
          <Link
            to={to}
            className="vertical-card__cta"
            onClick={() => onCursorChange?.(false)}
          >
            Inspect Residence
            <span aria-hidden="true">&rarr;</span>
          </Link>
        ) : (
          <button
            type="button"
            className="vertical-card__cta"
            onClick={handleAction}
            aria-pressed={isActive}
          >
            {isActive ? 'Viewing Dossier' : 'Inspect Residence'}
            <span aria-hidden="true">&rarr;</span>
          </button>
        )}
      </div>
    </article>
  )
}
