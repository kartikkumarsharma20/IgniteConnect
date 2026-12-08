import api from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors during local logout
    }
  },
};
