import { apiClient } from './client';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  imageUrl?: string;
}

export interface ChatThread {
  id: string;
  title: string;
  cropContext?: string;
  messages: ChatMessage[];
}

export const chatApi = {
  getConversations: async (): Promise<ChatThread[]> => {
    return apiClient('/conversations');
  },

  createConversation: async (title?: string, cropContext?: string): Promise<ChatThread> => {
    return apiClient('/conversations', {
      method: 'POST',
      body: JSON.stringify({ title, cropContext }),
    });
  },

  deleteConversation: async (id: string): Promise<void> => {
    return apiClient(`/conversations/${id}`, {
      method: 'DELETE',
    });
  },

  sendMessage: async (conversationId: string, message?: string, imageData?: string, cropContext?: string): Promise<ChatMessage> => {
    return apiClient('/chat', {
      method: 'POST',
      body: JSON.stringify({ conversationId, message, imageData, cropContext }),
    });
  },
};
