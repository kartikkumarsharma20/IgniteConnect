import api from './api';

export const chatService = {
  async getConversations() {
    const { data } = await api.get('/conversations');
    return data.data;
  },
  async createOrGetConversation(payload) {
    const { data } = await api.post('/conversations', payload);
    return data.data;
  },
  async getMessages(conversationId) {
    const { data } = await api.get(`/conversations/${conversationId}/messages`);
    return data.data;
  },
  async sendMessage(conversationId, payload) {
    const { data } = await api.post(`/conversations/${conversationId}/messages`, payload);
    return data.data;
  },
  async deleteMessage(messageId) {
    const { data } = await api.delete(`/messages/${messageId}`);
    return data.data;
  },
};
