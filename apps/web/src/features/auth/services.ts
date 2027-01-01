import { api } from '../../shared/lib/api';
import type { AuthResult, Credentials, Registration, Session } from './types';
export const authService = {
  login: (body: Credentials) => api<AuthResult>('/auth/login', { method: 'POST', body }),
  register: (body: Registration) => api<AuthResult>('/auth/register', { method: 'POST', body }),
  me: (signal?: AbortSignal) => api<Session>('/auth/me', { signal }),
};
