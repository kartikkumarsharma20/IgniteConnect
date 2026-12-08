import api from './api';

export const userService = {
  async getMe() {
    const { data } = await api.get('/users/me');
    return data.data;
  },
  async updateMe(payload) {
    const { data } = await api.put('/users/me', payload);
    return data.data;
  },
  async listUsers(params = {}) {
    const { data } = await api.get('/users', { params });
    return data.data;
  },
  async getUserById(id) {
    const { data } = await api.get(`/users/${id}`);
    return data.data;
  },
  async followUser(userId) {
    const { data } = await api.post(`/users/${userId}/follow`);
    return data.data;
  },
  async unfollowUser(userId) {
    const { data } = await api.delete(`/users/${userId}/unfollow`);
    return data.data;
  },
  async getFollowers(userId) {
    const { data } = await api.get(`/users/${userId}/followers`);
    return data.data;
  },
  async getFollowing(userId) {
    const { data } = await api.get(`/users/${userId}/following`);
    return data.data;
  },
  async getFollowStatus(userId) {
    const { data } = await api.get(`/users/${userId}/follow-status`);
    return data.data;
  },
};
