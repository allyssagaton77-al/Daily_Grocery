// Local storage is an UNTRUSTED cache only. The backend is the source of truth
// for identity, roles, prices, stock and payment status.
const TOKEN_KEY = 'dg.auth.token';
const USER_KEY = 'dg.auth.user';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export function getCachedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function setCachedUser(user) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

export const clearAuthCache = () => {
  clearToken();
  setCachedUser(null);
};
