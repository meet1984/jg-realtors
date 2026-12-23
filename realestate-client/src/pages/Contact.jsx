import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EnquiryForm } from '../components/EnquiryForm'
import { Reveal } from '../components/motion/Reveal'
import { publicApi } from '../services/publicApi'

export function Contact() {
  const [searchParams] = useSearchParams()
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
              Send an enquiry directly to our team. If you arrived from a
              listing, that residence is pre-filled below.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="contact-section" aria-label="Contact enquiry form">
        <div className="container">
          <Reveal y={24} className="detail-panel" style={{ maxWidth: '46rem' }}>
            <EnquiryForm
              key={prefillProperty?.id || 'general'}
              idPrefix="contact-enquiry"
              propertyId={prefillProperty?.id || null}
              propertyTitle={prefillProperty?.title || ''}
              source="contact_page"
              heading="Send an Enquiry"
            />
          </Reveal>
        </div>
      </section>
    </div>
  )
}
