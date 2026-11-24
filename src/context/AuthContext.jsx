import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../api/auth';
import { clearAuthCache, getCachedUser, getToken, setCachedUser, setToken } from '../utils/token';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getCachedUser());
  const [ready, setReady] = useState(false);

  // Rehydrate from the server on load; local storage is only a cache.
  useEffect(() => {
    let active = true;
    if (!getToken()) {
      setReady(true);
      return undefined;
    }
    const controller = new AbortController();
    getMe(controller.signal)
      .then(({ data }) => {
        if (!active) return;
        setUser(data);
        setCachedUser(data);
      })
      .catch(() => {
        if (!active) return;
        clearAuthCache();
        setUser(null);
      })
      .finally(() => active && setReady(true));
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleUnauthorized = useCallback(() => {
    clearAuthCache();
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [handleUnauthorized]);

  const login = useCallback(async (credentials) => {
    const { data } = await apiLogin(credentials);
    // Expected envelope data: { token, user }
    const token = data?.token || data?.accessToken;
    if (token) setToken(token);
    const nextUser = data?.user || data;
    setUser(nextUser);
    setCachedUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await apiRegister(payload);
    const token = data?.token || data?.accessToken;
    if (token) setToken(token);
    const nextUser = data?.user || data;
    setUser(nextUser);
    setCachedUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    clearAuthCache();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token: getToken(),
      ready,
      isAuthenticated: Boolean(user && getToken()),
      isAdmin: ['admin', 'staff'].includes(user?.role),
      login,
      register,
      logout,
    }),
    [user, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
