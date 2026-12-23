import { Link } from 'react-router-dom'
import studyFacade from '../assets/properties/study-facade.jpg'
import studyInterior from '../assets/properties/study-interior.jpg'
import { ParallaxImage } from './motion/ParallaxImage'
import { Reveal } from './motion/Reveal'

export function EditorialPhilosophy({ compact = false, sectionIndex = '01' }) {
  if (compact) {
    return (
      <section
        id="about"
        className="philosophy philosophy--compact"
        aria-labelledby="short-about-heading"
      >
        <div className="container">
          <div className="philosophy__grid">
            <Reveal className="philosophy__rail" y={18}>
              <p className="section-label">
                <span className="section-label__index">{sectionIndex}</span>
                About
              </p>
              <div className="section-rule" aria-hidden="true" />
            </Reveal>

            <div className="philosophy__statement-col">
              <Reveal delay={0.08} y={24}>
                <h2 id="short-about-heading" className="philosophy__headline">
                  Homes selected for honest material, climate, and{' '}
                  <em>quiet proportion</em>.
                </h2>
              </Reveal>

              <Reveal delay={0.16} y={20} className="philosophy__compact-body">
                <p className="philosophy__prose">
                  We represent residences built around natural stone, generous
                  daylight, and calm spatial flow — shaped for weather, light,
                  and generations.
                </p>
                <Link to="/about" className="vertical-card__cta">
                  Read Full Philosophy
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      id="philosophy"
      className="philosophy"
      aria-labelledby="philosophy-heading"
    >
      <div className="container">
        <div className="philosophy__grid">
          <Reveal className="philosophy__rail" y={18}>
            <p className="section-label">
              <span className="section-label__index">{sectionIndex}</span>
              Story
            </p>
            <div className="section-rule" aria-hidden="true" />
          </Reveal>

          <div className="philosophy__statement-col">
            <Reveal delay={0.08} y={26}>
              <h2 id="philosophy-heading" className="philosophy__headline">
                Homes selected for honest material, climate, and{' '}
                <em>quiet proportion</em>.
              </h2>
            </Reveal>

            <Reveal delay={0.18} y={22} className="philosophy__prose-grid">
              <p className="philosophy__prose">
                Every residence in our portfolio begins with geology and craft:
                hand-cut Dholpur stone around a sunken reflection courtyard, or
                restored laterite masonry opened to the monsoon. We favor
                surfaces that deepen with weather rather than imitate novelty.
              </p>

              <p className="philosophy__prose">
                Architecture is equally defined by what it leaves unbuilt. From
                floor-to-ceiling glazing framing wide horizons to shaded teak
                pavilions between garden and room, each home pairs generous
                daylight with private stillness.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="philosophy__diptych">
          <Reveal
            className="editorial-figure editorial-figure--primary"
            delay={0.05}
            y={30}
          >
            <figure className="editorial-figure__inner">
              <ParallaxImage
                src={studyFacade}
                alt="Contemporary architectural residence framed by warm natural light, stone, and generous glazing"
                frameClassName="editorial-figure__frame editorial-figure__frame--landscape"
                className="editorial-figure__img"
                range={28}
                scale={1.12}
                style={{ aspectRatio: '4 / 3' }}
              />
              <figcaption className="editorial-figure__caption">
                <span className="editorial-figure__tag">Study 01</span>
                <span>
                  Threshold geometry, shaded planes, and warm stone facades
                </span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal
            className="editorial-figure editorial-figure--secondary"
            delay={0.18}
            y={36}
          >
            <figure className="editorial-figure__inner">
              <ParallaxImage
                src={studyInterior}
                alt="Quiet architectural interior showcasing clean spatial proportion and daylight planes"
                frameClassName="editorial-figure__frame editorial-figure__frame--portrait"
                className="editorial-figure__img"
                range={40}
                scale={1.14}
                style={{ aspectRatio: '3 / 4' }}
              />
              <figcaption className="editorial-figure__caption">
                <span className="editorial-figure__tag">Study 02</span>
                <span>
                  Interior stillness, daylight gradation, and framed views
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
