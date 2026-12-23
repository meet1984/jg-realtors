import { motion, useReducedMotion } from 'framer-motion'
import { EASE_ARCHITECTURAL } from './motion/motionTokens'
import { ParallaxImage } from './motion/ParallaxImage'
import { Reveal } from './motion/Reveal'
import { useSmoothScroll } from './motion/scrollContext'
import { PrivateViewingForm } from './PrivateViewingForm'

export function ListingDetailView({
  properties,
  property,
  onSelectProperty,
  headingRef,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { scrollToTarget } = useSmoothScroll()

  return (
    <section
      id="listing-detail"
      className="detail-section"
      aria-labelledby="detail-property-title"
    >
      <div className="container">
        <Reveal className="detail-topbar" y={18}>
          <div className="detail-topbar__label">
            <p className="section-label">
              <span className="section-label__index">02</span>
              Residence Dossier &middot; {property.index} / 0
              {properties.length}
            </p>
          </div>

          <div
            className="detail-switcher"
            role="group"
            aria-label="Select residence dossier"
          >
            {properties.map((item) => {
              const isSelected = item.id === property.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`detail-switcher__tab${
                    isSelected ? ' detail-switcher__tab--active' : ''
                  }`}
                  onClick={() => onSelectProperty(item.id, false)}
                >
                  <span className="detail-switcher__num tabular-nums">
                    {item.index}
                  </span>
                  <span className="detail-switcher__name">{item.name}</span>
                </button>
              )
            })}
          </div>
        </Reveal>

        <a
          href="#private-viewing"
          className="detail-mobile-jump"
          onClick={(event) => {
            event.preventDefault()
            scrollToTarget('#private-viewing', { offset: -96 })
          }}
        >
          Skip to Specs &amp; Private Viewing &darr;
        </a>

        {/* 50/50 Split-Panel Architecture */}
        <motion.div
          className="detail-split"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_ARCHITECTURAL }}
        >
          {/* Left Panel (50%): Vertical Scrolling Photo Gallery */}
          <div className="detail-gallery" aria-label={`${property.name} gallery`}>
            {property.gallery.map((photo, index) => (
              <Reveal
                key={photo.id}
                delay={index === 0 ? 0.04 : 0.08}
                y={26}
              >
                <figure className="detail-gallery__item">
                  <div
                    className="detail-gallery__frame"
                    style={{ aspectRatio: photo.aspect }}
                  >
                    <ParallaxImage
                      src={photo.url}
                      alt={photo.alt}
                      frameClassName="detail-gallery__parallax"
                      className="detail-gallery__img"
                      range={20}
                      scale={1.1}
                      style={{ aspectRatio: photo.aspect }}
                    />
                  </div>
                  <figcaption className="detail-gallery__caption">
                    <span className="detail-gallery__plate tabular-nums">
                      Plate 0{index + 1} / 0{property.gallery.length}
                    </span>
                    <span>{photo.caption}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          {/* Right Panel (50%, Sticky): Specs & 3-Field Private Viewing Form */}
          <aside id="private-viewing" className="detail-panel-wrap">
            <div className="detail-panel">
              <div className="detail-panel__header">
                <div className="detail-panel__top-row">
                  <p className="property-card__location">
                    {property.location}
                  </p>
                  <span className="detail-panel__index tabular-nums">
                    Ref. {property.index}
                  </span>
                </div>

                <h2
                  id="detail-property-title"
                  ref={headingRef}
                  tabIndex={-1}
                  className="detail-panel__title"
                >
                  {property.name}
                </h2>

                <p className="detail-panel__price tabular-nums">
                  {property.price}
                </p>

                <p className="detail-panel__tagline">{property.tagline}</p>
              </div>

              <dl className="detail-specs" aria-label="Property specifications">
                {property.specGrid.map((spec) => (
                  <div key={spec.label} className="detail-specs__cell">
                    <dt className="spec-item__label">{spec.label}</dt>
                    <dd className="detail-specs__value tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <PrivateViewingForm
                key={property.id}
                idPrefix="dossier-viewing"
                propertyName={property.name}
                propertyLocation={property.location}
              />
            </div>
          </aside>
        </motion.div>
      </div>
    </section>
  )
}
