import { apiFetch, unwrap } from './client';

export const listOrders = (params = {}, signal) => {
  const query = new URLSearchParams(params).toString();
  return apiFetch(`/orders${query ? `?${query}` : ''}`, { auth: true, signal }).then(unwrap);
};

export const getOrder = (id, signal) =>
  apiFetch(`/orders/${encodeURIComponent(id)}`, { auth: true, signal }).then(unwrap);

/** Read-only reconciliation call used by the payment return pages. */
export const verifyPayment = (id, signal) =>
  apiFetch(`/orders/${encodeURIComponent(id)}/verify`, {
    method: 'POST',
    auth: true,
    signal,
  }).then(unwrap);
