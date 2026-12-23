import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EnquiryForm } from '../components/EnquiryForm'
import { Reveal } from '../components/motion/Reveal'
import { publicApi } from '../services/publicApi'
import { formatInrPrice } from '../utils/formatters'

function getWhatsAppHref(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : ''
}

function getSafeMapUrl(raw) {
  const trimmed = String(raw || '').trim()
  return trimmed.startsWith('https://') ? trimmed : ''
}

export function Contact() {
  const [searchParams, setSearchParams] = useSearchParams()
  const propertyIdParam = searchParams.get('property')
  const [prefillProperty, setPrefillProperty] = useState(null)

  const phone = (import.meta.env.VITE_CONTACT_PHONE || '').trim()
  const whatsappRaw = (import.meta.env.VITE_CONTACT_WHATSAPP || '').trim()
  const email = (import.meta.env.VITE_CONTACT_EMAIL || '').trim()
  const mapEmbedUrl = getSafeMapUrl(import.meta.env.VITE_MAP_EMBED_URL)
  const whatsappHref = getWhatsAppHref(whatsappRaw)
  const hasDirectChannels = Boolean(phone || whatsappHref || email)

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
      <section className="page-hero" aria-labelledby="contact-page-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">Contact</span>
              Private Appointments
            </p>
            <h1 id="contact-page-title" className="page-hero__title">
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
            {/* Left: Direct Channels & Map */}
            <Reveal className="contact-info" y={24}>
              <div className="contact-info__group">
                <p className="section-label">
                  <span className="section-label__index">01</span>
                  Direct Channels
                </p>

                {hasDirectChannels ? (
                  <div className="contact-channels">
                    {phone ? (
                      <div className="contact-channel-card">
                        <span className="spec-item__label">Phone</span>
                        <a
                          href={`tel:${phone.replace(/\s+/g, '')}`}
                          className="contact-channel-card__value tabular-nums"
                        >
                          {phone}
                        </a>
                      </div>
                    ) : null}

                    {whatsappHref ? (
                      <div className="contact-channel-card">
                        <span className="spec-item__label">WhatsApp</span>
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary contact-wa-btn"
                        >
                          Chat on WhatsApp &rarr;
                        </a>
                      </div>
                    ) : null}

                    {email ? (
                      <div className="contact-channel-card">
                        <span className="spec-item__label">Email</span>
                        <a
                          href={`mailto:${email}`}
                          className="contact-channel-card__value"
                        >
                          {email}
                        </a>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="state-box">
                    <p className="state-box__title">Enquiry Form Active</p>
                    <p className="state-box__desc">
                      Submit the form to send an enquiry directly into the Admin
                      inbox. Direct phone, WhatsApp, email, and map links appear
                      automatically once configured in your client environment
                      file.
                    </p>
                  </div>
                )}
              </div>

              <div className="contact-info__group">
                <p className="section-label">
                  <span className="section-label__index">02</span>
                  Location Map
                </p>
                {mapEmbedUrl ? (
                  <div className="contact-map-frame">
                    <iframe
                      title="Office location map"
                      src={mapEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="contact-map-iframe"
                    />
                  </div>
                ) : (
                  <div className="contact-map-placeholder">
                    <span>Map embed will appear once configured</span>
                  </div>
                )}
              </div>
            </Reveal>

            {/* Right: Enquiry Form with Optional Property Pre-fill */}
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
