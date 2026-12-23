import { ContactChannels } from '../../components/ContactChannels'
import { Reveal } from '../../components/motion/Reveal'
import { getContactConfig } from '../../utils/contactConfig'

export function StaticContact() {
  const contact = getContactConfig()

  return (
    <div className="page-offset">
      <section className="page-hero" aria-labelledby="static-contact-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">Contact</span>
              Direct Channels
            </p>
            <h1 id="static-contact-title" className="page-hero__title">
              Speak With Us <em>Directly</em>.
            </h1>
            <p className="page-hero__subtitle">
              Reach our team by phone, WhatsApp, or email to arrange a private
              viewing across New Delhi, Gurugram, or North Goa.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="contact-section" aria-label="Direct contact details">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-info" y={24}>
              <div className="contact-info__group">
                <p className="section-label">
                  <span className="section-label__index">01</span>
                  Phone, WhatsApp &amp; Email
                </p>
                <ContactChannels showMap={false} />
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
              <p className="section-label" style={{ marginBottom: '1rem' }}>
                <span className="section-label__index">02</span>
                Location Map
              </p>
              {contact.mapEmbedUrl ? (
                <div className="contact-map-frame contact-map-frame--tall">
                  <iframe
                    title="Office location map"
                    src={contact.mapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="contact-map-iframe"
                  />
                </div>
              ) : (
                <div className="contact-map-placeholder contact-map-frame--tall">
                  <span>Map preview unavailable</span>
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
