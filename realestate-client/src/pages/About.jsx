import { Link } from 'react-router-dom'
import { EditorialPhilosophy } from '../components/EditorialPhilosophy'
import { Reveal } from '../components/motion/Reveal'

export function About() {
  return (
    <div className="page-offset">
      <section className="page-hero" aria-labelledby="about-page-title">
        <div className="container">
          <Reveal immediate y={20}>
            <p className="section-label">
              <span className="section-label__index">About</span>
              Architectural Approach
            </p>
            <h1 id="about-page-title" className="page-hero__title">
              Enduring Stone, Daylight, and <em>Calm Proportion</em>.
            </h1>
            <p className="page-hero__subtitle">
              A focused portfolio of private residences selected for regional
              craftsmanship, climate responsiveness, and quiet permanence across
              New Delhi, Gurugram, and North Goa.
            </p>
          </Reveal>
        </div>
      </section>

      <EditorialPhilosophy />

      <section className="contact-band" aria-labelledby="about-cta-heading">
        <div className="container">
          <div className="contact-band__inner">
            <Reveal className="contact-band__copy" y={20}>
              <p className="section-label">
                <span className="section-label__index">02</span>
                Explore Further
              </p>
              <h2 id="about-cta-heading" className="contact-band__heading">
                Inspect all three residences or schedule an appointment.
              </h2>
            </Reveal>

            <Reveal delay={0.12} y={18} className="contact-band__actions">
              <Link to="/listings" className="btn-primary">
                View All Listings
              </Link>
              <Link to="/contact" className="btn-secondary">
                Contact Us
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
