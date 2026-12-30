import { api } from './api';
import type { UserResponse, UpdateProfileRequest, PagedResult } from '@/types';

export const userService = {
  getProfile: async (): Promise<UserResponse> => {
    const res = await api.get<UserResponse>('/users/me');
    return res.data;
  },
  updateProfile: async (data: UpdateProfileRequest): Promise<UserResponse> => {
    const res = await api.put<UserResponse>('/users/me', data);
    return res.data;
  },
  uploadAvatar: async (formData: FormData): Promise<{ url: string }> => {
    const res = await api.post<{ url: string }>('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await api.put('/auth/change-password', { currentPassword, newPassword });
  },

  // Admin
  getAllUsers: async (params?: { search?: string; role?: string; page?: number; pageSize?: number }): Promise<PagedResult<UserResponse>> => {
    const res = await api.get<PagedResult<UserResponse>>('/admin/users', { params });
    return res.data;
  },
  updateUserRole: async (userId: number, roleName: string): Promise<void> => {
    await api.patch(`/admin/users/${userId}/role`, { roleName });
  },
  deactivateUser: async (userId: number): Promise<void> => {
    await api.patch(`/admin/users/${userId}/deactivate`);
  },
  activateUser: async (userId: number): Promise<void> => {
    await api.patch(`/admin/users/${userId}/activate`);
  },
  createUser: async (data: { firstName: string; lastName: string; email: string; password: string; roleName: string }): Promise<UserResponse> => {
    const res = await api.post<UserResponse>('/admin/users', data);
    return res.data;
  },
};

