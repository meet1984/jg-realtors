export function LoadingState({ message = 'Loading…' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="state-box__bar" aria-hidden="true" />
      <p className="state-box__title">{message}</p>
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="state-box">
      <p className="state-box__eyebrow">Empty</p>
      <p className="state-box__title">{title}</p>
      {description ? <p className="state-box__desc">{description}</p> : null}
      {action ? <div className="state-box__action">{action}</div> : null}
    </div>
  )
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}) {
  return (
    <div className="state-box state-box--error" role="alert">
      <p className="state-box__eyebrow">Error</p>
      <p className="state-box__title">{title}</p>
      {message ? <p className="state-box__desc">{message}</p> : null}
      {onRetry ? (
        <div className="state-box__action">
          <button type="button" className="btn-secondary" onClick={onRetry}>
            Try Again
          </button>
        </div>
      ) : null}
    </div>
  )
}
