import { apiRequest } from '@/lib/api-client';
import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from './types';

export const authApi = {
  register: (payload: RegisterPayload) =>
    apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginPayload) =>
    apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiRequest<AuthUser>('/auth/me', { auth: true }),

  logout: (refreshToken: string) =>
    apiRequest('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
      auth: true,
    }),
};
