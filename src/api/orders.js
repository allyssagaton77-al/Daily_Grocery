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

/**
 * Signed receipt reads used after a gateway redirect. The login token may have
 * expired while the customer was paying, so these carry the receipt token that
 * the backend added to the return URL. Only status fields are returned.
 */
const receiptPath = (id, receipt) =>
  `/receipts/${encodeURIComponent(id)}?receipt=${encodeURIComponent(receipt)}`;

export const getReceipt = (id, receipt, signal) =>
  apiFetch(receiptPath(id, receipt), { signal }).then(unwrap);

export const verifyReceiptPayment = (id, receipt) =>
  apiFetch(
    `/receipts/${encodeURIComponent(id)}/verify?receipt=${encodeURIComponent(receipt)}`,
    { method: 'POST' },
  ).then(unwrap);
