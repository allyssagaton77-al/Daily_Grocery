import { apiFetch, unwrap } from './client';

export function listProducts(params = {}, signal) {
  const query = new URLSearchParams(
    Object.entries(params).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== '') acc[key] = String(value);
      return acc;
    }, {}),
  );
  const suffix = query.toString() ? `?${query}` : '';
  return apiFetch(`/products${suffix}`, { signal }).then(unwrap);
}

export function getProduct(id, signal) {
  return apiFetch(`/products/${encodeURIComponent(id)}`, { signal }).then(unwrap);
}

export function listCategories(signal) {
  return apiFetch('/categories', { signal }).then(unwrap);
}

export function getProductReviews(id, signal) {
  return apiFetch(`/products/${encodeURIComponent(id)}/reviews`, { signal }).then(unwrap);
}

export function getRelatedProducts(id, signal) {
  return apiFetch(`/products/${encodeURIComponent(id)}/related`, { signal }).then(unwrap);
}
