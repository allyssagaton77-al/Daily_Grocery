import Icon from './Icon';

const FRIENDLY = {
  401: 'Your session expired. Please sign in again.',
  403: 'You do not have permission to do that.',
  409: 'Your cart or order state changed. Please review and try again.',
  422: 'Please check the highlighted fields and try again.',
  503: 'That service is temporarily unavailable. Please try again shortly.',
  COUPON_EXPIRED: 'This coupon has expired.',
  INVALID_COUPON: 'That coupon code is not valid.',
  AI_UNAVAILABLE: 'The AI assistant is unavailable right now. Try a normal search instead.',
  OUT_OF_STOCK: 'Sorry, one of these items just ran out of stock.',
  NETWORK_ERROR: 'No connection. Showing cached data only.',
};

export default function ErrorAlert({ error, onRetry }) {
  if (!error) return null;
  const code = error.code || '';
  const message = FRIENDLY[error.status] || FRIENDLY[code] || error.message || 'Something went wrong.';
  const fieldErrors = error.details?.fields || error.details;

  return (
    <div className="error-alert" role="alert">
      <Icon name="alert" size={18} />
      <div>
        <strong>{message}</strong>
        {code && code !== 'UNKNOWN_ERROR' && <small className="muted">Code: {code}{error.requestId ? ` · Ref: ${error.requestId}` : ''}</small>}
        {fieldErrors && typeof fieldErrors === 'object' && (
          <ul>
            {Object.entries(fieldErrors).slice(0, 5).map(([field, msg]) => (
              <li key={field}>{field}: {Array.isArray(msg) ? msg[0] : String(msg)}</li>
            ))}
          </ul>
        )}
        {onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}
      </div>
    </div>
  );
}
