// ── File: frontend/src/services/notificationService.ts ───────────────────────
import { api } from './api';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: 'Info' | 'Success' | 'Warning' | 'Achievement' | 'Course' | 'Quiz' | 'System';
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

export const notificationService = {
  getAll: async (unreadOnly = false): Promise<AppNotification[]> => {
    const res = await api.get<AppNotification[]>('/notifications', {
      params: { unreadOnly }
    });
    return res.data;
  },

  getUnreadCount: async (): Promise<number> => {
    const res = await api.get<{ count: number }>('/notifications/unread-count');
    return res.data.count;
  },

  markRead: async (id: number): Promise<void> => {
    await api.patch(`/notifications/${id}/read`);
  },

  markAllRead: async (): Promise<void> => {
    await api.patch('/notifications/read-all');
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/notifications/${id}`);
  },

  clearRead: async (): Promise<void> => {
    await api.delete('/notifications/clear-read');
  },
};