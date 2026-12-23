import { useState } from 'react'
import { PrivateViewingForm } from '../components/PrivateViewingForm'
import { Reveal } from '../components/motion/Reveal'
import { PROPERTIES } from '../data/properties'

export function Contact() {
  const [selectedId, setSelectedId] = useState(PROPERTIES[0].id)
  const selectedProperty =
    PROPERTIES.find((item) => item.id === selectedId) ?? PROPERTIES[0]

  return (
    <div className="page-offset">
      <section className="page-hero" aria-labelledby="contact-page-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">Contact</span>
              Private Appointments
            </p>
            <h1 id="contact-page-title" className="page-hero__title">
              Schedule a Private <em>Viewing</em>.
            </h1>
            <p className="page-hero__subtitle">
              Choose a residence below and share your preferred date to record a
              private viewing inquiry.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="contact-section" aria-label="Contact inquiry form">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-info" y={24}>
              <div className="contact-info__group">
                <p className="section-label">
                  <span className="section-label__index">01</span>
                  Select Residence
                </p>
                <div
                  className="contact-residence-list"
                  role="group"
                  aria-label="Choose a residence for your inquiry"
                >
                  {PROPERTIES.map((property) => {
                    const isActive = property.id === selectedProperty.id
                    return (
                      <button
                        key={property.id}
                        type="button"
                        aria-pressed={isActive}
                        className={`contact-residence-btn${
                          isActive ? ' contact-residence-btn--active' : ''
                        }`}
                        onClick={() => setSelectedId(property.id)}
                      >
                        <span className="contact-residence-btn__top">
                          <span className="property-card__index">
                            {property.index}
                          </span>
                          <span className="property-card__price tabular-nums">
                            {property.price}
                          </span>
                        </span>
                        <span className="contact-residence-btn__title">
                          {property.name}
                        </span>
                        <span className="property-card__location">
                          {property.location}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="contact-info__locations">
                <p className="spec-item__label">Represented Locations</p>
                <p className="contact-info__meta">
                  Chattarpur Farms, New Delhi &middot; DLF Phase 5, Gurugram
                  &middot; Assagao, North Goa
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1} y={24} className="contact-form-panel">
              <div className="detail-panel">
                <div className="detail-panel__header">
                  <p className="property-card__location">
                    {selectedProperty.location}
                  </p>
                  <h2 className="detail-panel__title">
                    {selectedProperty.name}
                  </h2>
                  <p className="detail-panel__price tabular-nums">
                    {selectedProperty.price}
                  </p>
                </div>

                <PrivateViewingForm
                  key={selectedProperty.id}
                  idPrefix="contact-viewing"
                  propertyName={selectedProperty.name}
                  propertyLocation={selectedProperty.location}
                  heading="Send an Inquiry"
                  note={`Record your preferred date to view ${selectedProperty.name}.`}
                  submitLabel="Send Inquiry"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
