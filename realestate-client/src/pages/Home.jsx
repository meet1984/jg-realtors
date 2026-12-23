import { Link } from 'react-router-dom'
import { EditorialPhilosophy } from '../components/EditorialPhilosophy'
import { Hero } from '../components/Hero'
import { PropertyCard } from '../components/PropertyCard'
import { Reveal } from '../components/motion/Reveal'
import { PROPERTIES } from '../data/properties'

export function Home({ onCursorChange }) {
  const [featureProperty, leftVertical, rightVertical] = PROPERTIES

  return (
    <>
      <Hero />

      {/* Featured Listings */}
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
                Curated Portfolio
              </h2>
              <Link to="/listings" className="vertical-card__cta">
                View All Listings
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </Reveal>
          </div>

          {featureProperty ? (
            <Reveal delay={0.08} y={32}>
              <PropertyCard
                property={featureProperty}
                variant="feature"
                to={`/listings?property=${featureProperty.id}`}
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
                      to={`/listings?property=${property.id}`}
                      onCursorChange={onCursorChange}
                    />
                  </Reveal>
                )
              })}
          </div>
        </div>
      </section>

      {/* Short About */}
      <EditorialPhilosophy compact />

      {/* Contact Callout Band */}
      <section className="contact-band" aria-labelledby="contact-band-heading">
        <div className="container">
          <div className="contact-band__inner">
            <Reveal className="contact-band__copy" y={22}>
              <p className="section-label">
                <span className="section-label__index">03</span>
                Private Inquiries
              </p>
              <h2 id="contact-band-heading" className="contact-band__heading">
                Arrange a private viewing across New Delhi, Gurugram, or North
                Goa.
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
