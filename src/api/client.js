import { getToken, clearToken } from '../utils/token';

export const API_BASE =
  typeof __API_BASE_URL__ !== 'undefined' ? __API_BASE_URL__ : '/api/v1';

export class ApiError extends Error {
  constructor(status, payload = {}) {
    const error = payload.error || {};
    super(error.message || `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.code = error.code || 'UNKNOWN_ERROR';
    this.details = error.details || null;
    this.requestId = payload.requestId || null;
    this.payload = payload;
  }
}

function buildUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * The ONLY network primitive in the app. Every endpoint wrapper uses this.
 * It understands the documented { success, data, meta } / { success, error } envelopes.
 */
export async function apiFetch(path, options = {}) {
  const {
    method = 'GET',
    body,
    signal,
    auth = false,
    idempotencyKey,
    headers = {},
  } = options;

  const token = getToken();
  const response = await fetch(buildUrl(path), {
    method,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }
    throw new ApiError(response.status, payload || {});
  }

  return payload || { success: true, data: null };
}

export function unwrap(payload) {
  const data = payload?.data ?? null;
  return {
    data,
    // List endpoints put pagination meta inside `data`; top-level meta is also
    // accepted so older endpoints keep working.
    meta: data?.meta ?? payload?.meta ?? null,
  };
}

export function isOnlineError(error) {
  return error instanceof TypeError || error?.name === 'AbortError' && error?.reason !== 'cancelled';
}
