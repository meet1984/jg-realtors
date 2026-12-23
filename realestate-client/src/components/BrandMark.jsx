import jgLogo from '../assets/jg-realtors-logo.jpg'

export function BrandMark({ size = 'sm', showSubtitle = false, label }) {
  const displayLabel = label || 'JG Realtors'

  return (
    <span className={`brand-lockup brand-lockup--${size}`}>
      <span className="brand-lockup__emblem" aria-hidden="true">
        <img
          src={jgLogo}
          alt=""
          className="brand-lockup__img"
          loading="eager"
          decoding="async"
        />
      </span>
      <span className="brand-lockup__text">
        <span className="brand-lockup__name">{displayLabel}</span>
        {showSubtitle ? (
          <span className="brand-lockup__sub">Real Estate</span>
        ) : null}
      </span>
    </span>
  )
}
