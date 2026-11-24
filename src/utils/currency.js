// Change this single constant if your backend returns prices in another currency.
export const CURRENCY = 'PHP';
export const LOCALE = 'en-PH';

export function formatPrice(value) {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return '₱0.00';
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
