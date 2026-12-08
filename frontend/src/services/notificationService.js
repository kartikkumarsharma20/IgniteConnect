import api from './api';

export const notificationService = {
  async getNotifications() {
    const { data } = await api.get('/notifications');
    return data.data;
  },
  async markRead(id) {
    const { data } = await api.put(`/notifications/${id}/read`);
    return data.data;
  },
  async markAllRead() {
    const { data } = await api.put('/notifications/read-all');
    return data.data;
  },
};
