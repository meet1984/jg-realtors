import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ContactChannels } from '../../components/ContactChannels'
import { EnquiryForm } from '../../components/EnquiryForm'
import { Reveal } from '../../components/motion/Reveal'
import { publicApi } from '../../services/publicApi'
import { formatInrPrice } from '../../utils/formatters'

export function LiveContact() {
  const [searchParams, setSearchParams] = useSearchParams()
  const propertyIdParam = searchParams.get('property')
  const [prefillProperty, setPrefillProperty] = useState(null)

  useEffect(() => {
    if (!propertyIdParam) return undefined
    let active = true
    publicApi
      .getProperty(propertyIdParam)
      .then((res) => {
        if (active) setPrefillProperty(res.data)
      })
      .catch(() => {
        if (active) setPrefillProperty(null)
      })
    return () => {
      active = false
    }
  }, [propertyIdParam])

  const activeProperty = propertyIdParam ? prefillProperty : null

  const clearPrefill = () => {
    setPrefillProperty(null)
    setSearchParams({})
  }

  return (
    <div className="page-offset">
      <section className="page-hero" aria-labelledby="live-contact-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">Contact</span>
              Private Appointments
            </p>
            <h1 id="live-contact-title" className="page-hero__title">
              Speak With Us <em>Directly</em>.
            </h1>
            <p className="page-hero__subtitle">
              Send an enquiry, call, or message on WhatsApp to arrange a private
              viewing.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="contact-section" aria-label="Contact details and form">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-info" y={24}>
              <div className="contact-info__group">
                <p className="section-label">
                  <span className="section-label__index">01</span>
                  Direct Channels &amp; Map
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

                <EnquiryForm
                  key={activeProperty?.id || 'general'}
                  idPrefix="contact-enquiry"
                  propertyId={activeProperty?.id || null}
                  propertyTitle={activeProperty?.title || ''}
                  source="contact_page"
                  heading="Send an Enquiry"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
