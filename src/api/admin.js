import { apiFetch, unwrap } from './client';

export const adminDashboard = (signal) =>
  apiFetch('/admin/dashboard', { auth: true, signal }).then(unwrap);

export const adminProducts = (signal) =>
  apiFetch('/admin/products', { auth: true, signal }).then(unwrap);

export const saveProduct = (product, signal) =>
  apiFetch(product.id ? `/admin/products/${product.id}` : '/admin/products', {
    method: product.id ? 'PATCH' : 'POST',
    auth: true,
    body: product,
    signal,
  }).then(unwrap);

export const deleteProduct = (id, signal) =>
  apiFetch(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
    signal,
  }).then(unwrap);

export const adjustStock = (id, payload, signal) =>
  apiFetch(`/admin/products/${encodeURIComponent(id)}/stock`, {
    method: 'POST',
    auth: true,
    body: payload,
    signal,
  }).then(unwrap);

export const adminOrders = (signal) =>
  apiFetch('/admin/orders', { auth: true, signal }).then(unwrap);

export const updateOrderStatus = (id, status, signal) =>
  apiFetch(`/admin/orders/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    auth: true,
    body: { status },
    signal,
  }).then(unwrap);
