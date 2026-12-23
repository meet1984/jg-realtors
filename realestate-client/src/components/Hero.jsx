import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { EASE_ARCHITECTURAL } from './motion/motionTokens'
import { Reveal } from './motion/Reveal'

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1760261131012-f63e216ecdb9?auto=format&fit=crop&w=2400&q=85'

export function Hero({ featuredProperty = null, children }) {
  const heroRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])

  return (
    <section ref={heroRef} id="top" className="hero" aria-label="Introduction">
      <div className="hero__media">
        <motion.div
          className="hero__media-inner"
          style={prefersReducedMotion ? undefined : { y: imageY }}
          initial={prefersReducedMotion ? false : { scale: 1.09 }}
          animate={{ scale: 1.03 }}
          transition={{ duration: 1.35, ease: EASE_ARCHITECTURAL }}
        >
          <img
            src={HERO_IMAGE_URL}
            alt="Sunlit minimalist stone courtyard with still reflection pool and architectural arches"
            className="hero__image"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </motion.div>
        <div className="hero__scrim" aria-hidden="true" />
      </div>

      <div className="container hero__content">
        <div className="hero__headline-group">
          <Reveal immediate delay={0.1} y={18} duration={0.8}>
            <p className="hero__eyebrow">
              <span className="hero__eyebrow-rule" aria-hidden="true" />
              <span>Private Architectural Real Estate</span>
            </p>
          </Reveal>

          <Reveal immediate delay={0.22} y={26} duration={0.95}>
            <h1 className="hero__title">
              Architecture Shaped by Light, <em>Stone</em>, and Stillness.
            </h1>
          </Reveal>

          <Reveal immediate delay={0.36} y={20} duration={0.85}>
            <p className="hero__subtitle">
              Discover curated residences managed directly through our private
              catalog.
            </p>
          </Reveal>
        </div>

        {children ? (
          <Reveal immediate delay={0.44} y={18} duration={0.85}>
            {children}
          </Reveal>
        ) : null}

        <Reveal immediate delay={0.5} y={18} duration={0.85}>
          <div className="hero__footer-bar">
            <div className="hero__actions">
              <Link to="/listings" className="btn-primary">
                Explore Residences
              </Link>
              <Link to="/about" className="btn-text-light">
                Read Philosophy
              </Link>
            </div>

            {featuredProperty ? (
              <Link
                to={`/listings/${featuredProperty.id}`}
                className="hero__featured"
              >
                <span className="hero__featured-label">Featured Residence</span>
                <span className="hero__featured-title">
                  {featuredProperty.title}
                </span>
                <span className="hero__featured-meta tabular-nums">
                  {featuredProperty.locality}, {featuredProperty.city}
                </span>
              </Link>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
