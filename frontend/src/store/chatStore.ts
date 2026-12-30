import { create } from 'zustand';
import type { GusMessage, GusConversation } from '@/types';
import { gusService } from '@/services/gusService';

interface ChatState {
  conversations: GusConversation[];
  activeConversationId: string | null;
  isTyping: boolean;
  error: string | null;

  activeMessages: GusMessage[];
  createConversation: () => string;
  selectConversation: (id: string) => void;
  sendMessage: (content: string, context?: string) => Promise<void>;
  deleteConversation: (id: string) => void;
  clearError: () => void;
}

const INITIAL_GUS_MSG: GusMessage = {
  id: 'gus-welcome',
  role: 'assistant',
  content: "👋 Hi! I'm Pathwise AI, your AI learning companion. I can explain concepts, generate quizzes, create flashcards, build study plans, and more. What would you like to work on today?",
  timestamp: new Date(),
};

export const useChatStore = create<ChatState>()((set, get) => ({
  conversations: [],
  activeConversationId: null,
  isTyping: false,
  error: null,

  get activeMessages() {
    const { conversations, activeConversationId } = get();
    const conv = conversations.find((c) => c.id === activeConversationId);
    return conv ? conv.messages : [INITIAL_GUS_MSG];
  },

  createConversation: () => {
    const id = crypto.randomUUID();
    const conv: GusConversation = {
      id,
      title: 'New conversation',
      messages: [INITIAL_GUS_MSG],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((s) => ({
      conversations: [conv, ...s.conversations],
      activeConversationId: id,
    }));
    return id;
  },

  selectConversation: (id) => set({ activeConversationId: id }),

  sendMessage: async (content, context) => {
    const { conversations, activeConversationId, createConversation } = get();
    let convId = activeConversationId;

    if (!convId) {
      convId = createConversation();
    }

    const userMsg: GusMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    // Optimistically add user message
    set((s) => ({
      conversations: s.conversations.map((c) =>
        c.id === convId
          ? {
              ...c,
              messages: [...c.messages, userMsg],
              title: c.messages.length === 1 ? content.slice(0, 40) : c.title,
              updatedAt: new Date(),
            }
          : c,
      ),
      isTyping: true,
      error: null,
    }));

    try {
      const currentConv = get().conversations.find((c) => c.id === convId);
      const history = (currentConv?.messages || [])
        .filter((m) => m.id !== 'gus-welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await gusService.chat({ message: content, conversationHistory: history, context });

      const aiMsg: GusMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: res.reply,
        timestamp: new Date(),
      };

      set((s) => ({
        conversations: s.conversations.map((c) =>
          c.id === convId
            ? { ...c, messages: [...c.messages, aiMsg], updatedAt: new Date() }
            : c,
        ),
        isTyping: false,
      }));
    } catch {
      set({ isTyping: false, error: 'Failed to get a response from Pathwise AI. Please try again.' });
    }
  },

  deleteConversation: (id) =>
    set((s) => ({
      conversations: s.conversations.filter((c) => c.id !== id),
      activeConversationId: s.activeConversationId === id ? null : s.activeConversationId,
    })),

  clearError: () => set({ error: null }),
}));
