import { apiFetch, unwrap } from './client';

/** Server validates the code and expiry — the client never calculates discounts. */
export const validateCoupon = (code, signal) =>
  apiFetch('/coupons/validate', {
    method: 'POST',
    auth: true,
    body: { code: String(code || '').trim().toUpperCase() },
    signal,
  }).then(unwrap);
