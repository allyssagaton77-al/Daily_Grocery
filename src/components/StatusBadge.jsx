const LABELS = {
  pending_payment: 'Awaiting payment',
  paid: 'Paid',
  pending: 'Preparing',
  confirmed: 'Confirmed',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  failed: 'Failed',
  refunded: 'Refunded',
};

export default function StatusBadge({ status }) {
  return <span className={`status-badge status-${status || 'pending'}`}>{LABELS[status] || status}</span>;
}
