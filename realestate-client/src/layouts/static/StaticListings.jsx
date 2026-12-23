import { Link } from 'react-router-dom'
import { PropertyCard } from '../../components/PropertyCard'
import { Reveal } from '../../components/motion/Reveal'
import { STATIC_PROPERTIES } from '../../data/properties'

export function StaticListings({ onCursorChange }) {
  const [featureProperty, ...restProperties] = STATIC_PROPERTIES

  return (
    <div className="page-offset">
      <section className="page-hero" aria-labelledby="static-listings-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">Collection</span>
              0{STATIC_PROPERTIES.length} Private Residences
            </p>
            <h1 id="static-listings-title" className="page-hero__title">
              Architectural <em>Brochure</em>.
            </h1>
            <p className="page-hero__subtitle">
              A calm, unhurried showcase of our represented homes across New
              Delhi, Gurugram, and North Goa.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className="showcase showcase--brochure"
        aria-label="Showcase properties"
      >
        <div className="container">
          {featureProperty ? (
            <Reveal delay={0.06} y={32}>
              <PropertyCard
                property={featureProperty}
                variant="feature"
                onCursorChange={onCursorChange}
              />
            </Reveal>
          ) : null}

          {restProperties.length > 0 ? (
            <div className="showcase__staggered">
              {restProperties.map((property, idx) => {
                const isOffset = idx % 2 === 1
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
        </div>
      </section>

      <section className="contact-band" aria-labelledby="brochure-cta-heading">
        <div className="container">
          <div className="contact-band__inner">
            <Reveal className="contact-band__copy" y={20}>
              <p className="section-label">
                <span className="section-label__index">Inquiries</span>
                Direct Contact
              </p>
              <h2 id="brochure-cta-heading" className="contact-band__heading">
                Request floor details or schedule a private visit.
              </h2>
            </Reveal>
            <Reveal delay={0.1} y={18} className="contact-band__actions">
              <Link to="/contact" className="btn-primary">
                Contact Us
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
