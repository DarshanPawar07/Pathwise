import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { UserResponse } from '@/types';
import { authService } from '@/services/authService';
import { clearAccessToken } from '@/services/api';

interface AuthState {
  user: UserResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    firstName: string; lastName: string;
    email: string; password: string; confirmPassword: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: UserResponse) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authService.login({ email, password });
          set({ user: res.user, isAuthenticated: true, isLoading: false });
        } catch (err: any) {
          const message = err?.response?.data?.message || 'Login failed. Please check your credentials.';
          set({ isLoading: false, error: message });
          throw err;
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authService.register(data);
          set({ user: res.user, isAuthenticated: true, isLoading: false });
        } catch (err: any) {
          const message = err?.response?.data?.message || 'Registration failed. Please try again.';
          set({ isLoading: false, error: message });
          throw err;
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } finally {
          clearAccessToken();
          set({ user: null, isAuthenticated: false, error: null });
        }
      },

      setUser: (user) => set({ user, isAuthenticated: true }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'skillabus-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    },
  ),
);
