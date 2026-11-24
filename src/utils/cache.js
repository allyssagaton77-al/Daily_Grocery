export function readCache(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled — the app stays usable in memory.
  }
}

export function removeCache(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const CACHE_KEYS = {
  cart: 'dg.cache.cart',
  recentSearches: 'dg.cache.recent-searches',
  lastOrderId: 'dg.cache.last-order-id',
};
