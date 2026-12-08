import api from './api';

export const communityService = {
  async getPosts(params = {}) {
    const { data } = await api.get('/posts', { params });
    return data.data;
  },
  async createPost(payload) {
    const { data } = await api.post('/posts', payload);
    return data.data;
  },
  async updatePost(id, payload) {
    const { data } = await api.put(`/posts/${id}`, payload);
    return data.data;
  },
  async deletePost(id) {
    const { data } = await api.delete(`/posts/${id}`);
    return data.data;
  },
  async likePost(id) {
    const { data } = await api.post(`/posts/${id}/like`);
    return data.data;
  },
  async unlikePost(id) {
    const { data } = await api.delete(`/posts/${id}/like`);
    return data.data;
  },
  async getComments(postId) {
    const { data } = await api.get(`/posts/${postId}/comments`);
    return data.data;
  },
  async addComment(postId, content) {
    const { data } = await api.post(`/posts/${postId}/comments`, { content });
    return data.data;
  },
  async deleteComment(commentId) {
    const { data } = await api.delete(`/comments/${commentId}`);
    return data.data;
  },
};
