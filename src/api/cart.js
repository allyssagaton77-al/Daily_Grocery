import { apiFetch, unwrap } from './client';

export const getCart = (signal) => apiFetch('/cart', { auth: true, signal }).then(unwrap);
export const addCartItem = (body, signal) =>
  apiFetch('/cart/items', { method: 'POST', auth: true, body, signal }).then(unwrap);
export const updateCartItem = (productId, quantity, signal) =>
  apiFetch(`/cart/items/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    auth: true,
    body: { quantity },
    signal,
  }).then(unwrap);
export const removeCartItem = (productId, signal) =>
  apiFetch(`/cart/items/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
    auth: true,
    signal,
  }).then(unwrap);
export const clearCart = (signal) =>
  apiFetch('/cart', { method: 'DELETE', auth: true, signal }).then(unwrap);
