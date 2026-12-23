import { Link, useSearchParams } from 'react-router-dom'
import { ContactChannels } from '../../components/ContactChannels'
import { WhatsAppContactForm } from '../../components/WhatsAppContactForm'
import { Reveal } from '../../components/motion/Reveal'
import { getStaticPropertyById } from '../../data/properties'
import { formatInrPrice } from '../../utils/formatters'

export function StaticContact() {
  const [searchParams, setSearchParams] = useSearchParams()
  const propertyIdParam = searchParams.get('property')
  const activeProperty = propertyIdParam
    ? getStaticPropertyById(propertyIdParam)
    : null

  const clearPrefill = () => {
    setSearchParams({})
  }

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
              Send your enquiry straight to WhatsApp, or reach us by phone and
              email to arrange a private viewing.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="contact-section" aria-label="Contact details and WhatsApp form">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-info" y={24}>
              <div className="contact-info__group">
                <p className="section-label">
                  <span className="section-label__index">01</span>
                  Direct Details &amp; Map
                </p>
                <ContactChannels showMap />
              </div>
            </Reveal>

            <Reveal delay={0.1} y={24} className="contact-form-panel">
              <div className="detail-panel">
                {activeProperty ? (
                  <div className="contact-prefill">
                    <div>
                      <p className="spec-item__label">Enquiring About</p>
                      <p className="contact-prefill__title">
                        <Link
                          to={`/listings/${activeProperty.id}`}
                          className="property-card__title-btn"
                        >
                          {activeProperty.title}
                        </Link>
                      </p>
                      <p className="property-card__location tabular-nums">
                        {activeProperty.locality}, {activeProperty.city} &middot;{' '}
                        {formatInrPrice(
                          activeProperty.priceInr,
                          activeProperty.purpose,
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="admin-text-link"
                      onClick={clearPrefill}
                    >
                      Clear
                    </button>
                  </div>
                ) : null}

                <WhatsAppContactForm
                  key={activeProperty?.id || 'general'}
                  idPrefix="static-wa-contact"
                  propertyId={activeProperty?.id || null}
                  propertyTitle={activeProperty?.title || ''}
                  saveToApi={false}
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
