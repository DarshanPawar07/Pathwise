import { api } from './api';

export interface GusMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface GusRequest {
  message: string;
  conversationHistory?: { role: string; content: string }[];
  context?: string;
}

export interface GusResponse {
  reply: string;
}

export const gusService = {
  chat: async (req: GusRequest): Promise<GusResponse> => {
    const response = await api.post<GusResponse>('/gus/chat', req);
    return response.data;
  },
};