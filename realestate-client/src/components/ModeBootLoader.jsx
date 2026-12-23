import { BrandMark } from './BrandMark'

export function ModeBootLoader() {
  return (
    <div className="mode-loader" role="status" aria-live="polite">
      <div className="mode-loader__inner">
        <BrandMark size="md" showSubtitle />
        <div className="mode-loader__track" aria-hidden="true">
          <div className="mode-loader__bar" />
        </div>
        <span className="sr-only">Loading JG Realtors…</span>
      </div>
    </div>
  )
}
