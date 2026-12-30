import { api, setAccessToken, clearAccessToken } from './api';
import type { LoginRequest, RegisterRequest, AuthResponse } from '@/types';

export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/login', data);
    setAccessToken(res.data.accessToken);
    return res.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/register', data);
    setAccessToken(res.data.accessToken);
    return res.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
    clearAccessToken();
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await api.post('/auth/reset-password', { token, newPassword });
  },

  me: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
};
