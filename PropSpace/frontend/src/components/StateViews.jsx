/**
 * Shared async UX state components: Loading, Empty, and Error views so every
 * screen renders explicit feedback instead of a broken/blank layout.
 */

export function Loader({ label = 'Loading…' }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="state state--empty">
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const message = typeof error === 'string' ? error : error?.message || 'Something went wrong';
  return (
    <div className="state state--error" role="alert">
      <h3>We hit a snag</h3>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn--secondary" onClick={onRetry} type="button">
          Try again
        </button>
      )}
    </div>
  );
}
