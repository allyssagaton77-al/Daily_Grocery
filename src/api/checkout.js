import { apiFetch, unwrap } from './client';
import { newIdempotencyKey } from '../utils/idempotency';

/**
 * Returns the hosted checkout URL from the backend (PayMongo / Maya sandbox).
 * The browser is redirected to that URL; no payment secret ever reaches the client.
 */
export function createCheckout(payload) {
  return apiFetch('/checkout', {
    method: 'POST',
    auth: true,
    body: payload,
    idempotencyKey: newIdempotencyKey(),
  }).then(unwrap);
}

export function getPaymentMethods(signal) {
  return apiFetch('/payments/methods', { signal }).then(unwrap);
}
