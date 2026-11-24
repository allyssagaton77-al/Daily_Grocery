import { useEffect } from 'react';
import Icon from './Icon';

/** Small confirmation toast. Shown only after the server confirms payment. */
export default function SuccessToast({ message, onDismiss, duration = 6000 }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [message, onDismiss, duration]);

  if (!message) return null;

  return (
    <div className="toast toast-success" role="status" aria-live="polite">
      <span className="toast-icon"><Icon name="check" size={16} /></span>
      <span className="toast-message">{message}</span>
      <button className="toast-close" onClick={onDismiss} aria-label="Dismiss notification">×</button>
    </div>
  );
}
