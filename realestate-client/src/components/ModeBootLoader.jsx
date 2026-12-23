export function ModeBootLoader() {
  return (
    <div className="mode-loader" role="status" aria-live="polite">
      <div className="mode-loader__inner">
        <p className="mode-loader__brand">
          <span className="site-header__brand-mark" aria-hidden="true" />
          <span>Jassi</span>
        </p>
        <div className="mode-loader__track" aria-hidden="true">
          <div className="mode-loader__bar" />
        </div>
        <span className="sr-only">Loading residences…</span>
      </div>
    </div>
  )
}
