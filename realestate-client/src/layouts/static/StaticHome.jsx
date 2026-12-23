import { Link } from 'react-router-dom'
import { EditorialPhilosophy } from '../../components/EditorialPhilosophy'
import { Hero } from '../../components/Hero'
import { PropertyCard } from '../../components/PropertyCard'
import { Reveal } from '../../components/motion/Reveal'
import { STATIC_PROPERTIES } from '../../data/properties'

export function StaticHome({ onCursorChange }) {
  const [featureProperty, leftVertical, rightVertical] = STATIC_PROPERTIES

  return (
    <>
      <Hero
        featuredProperty={featureProperty}
        eyebrow="New Delhi · Gurugram · North Goa"
        subtitle="Three private residences defined by hand-cut Dholpur limestone, uninterrupted Aravalli glazing, and restored Goan laterite."
      />

      {/* Story Section */}
      <EditorialPhilosophy sectionIndex="01" />

      {/* Showcase Properties */}
      <section className="showcase" aria-labelledby="static-showcase-heading">
        <div className="container">
          <div className="showcase__header">
            <Reveal className="showcase__rail" y={18}>
              <p className="section-label">
                <span className="section-label__index">02</span>
                Showcase
              </p>
              <div className="section-rule" aria-hidden="true" />
            </Reveal>

            <Reveal delay={0.1} y={24} className="showcase__intro">
              <h2 id="static-showcase-heading" className="showcase__heading">
                Selected Residences
              </h2>
              <Link to="/listings" className="vertical-card__cta">
                View Brochure
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </Reveal>
          </div>

          {featureProperty ? (
            <Reveal delay={0.08} y={32}>
              <PropertyCard
                property={featureProperty}
                variant="feature"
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
                      onCursorChange={onCursorChange}
                    />
                  </Reveal>
                )
              })}
          </div>
        </div>
      </section>

      {/* Contact Call-to-Action */}
      <section className="contact-band" aria-labelledby="static-cta-heading">
        <div className="container">
          <div className="contact-band__inner">
            <Reveal className="contact-band__copy" y={22}>
              <p className="section-label">
                <span className="section-label__index">03</span>
                Private Appointments
              </p>
              <h2 id="static-cta-heading" className="contact-band__heading">
                Speak directly with our team to arrange a private viewing.
              </h2>
            </Reveal>

            <Reveal delay={0.12} y={18} className="contact-band__actions">
              <Link to="/contact" className="btn-primary">
                Contact Us
              </Link>
              <Link to="/listings" className="btn-secondary">
                Explore Collection
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
