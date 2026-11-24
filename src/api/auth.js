import { apiFetch, unwrap } from './client';

export const login = async (credentials, signal) =>
  unwrap(await apiFetch('/auth/login', { method: 'POST', body: credentials, signal }));

export const register = async (payload, signal) =>
  unwrap(await apiFetch('/auth/register', { method: 'POST', body: payload, signal }));

export const getMe = async (signal) =>
  unwrap(await apiFetch('/auth/me', { auth: true, signal }));
