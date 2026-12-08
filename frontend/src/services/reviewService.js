import api from './api';

export const reviewService = {
  async getMentorProjects(params = {}) {
    const { data } = await api.get('/mentor/projects', { params });
    return data.data;
  },
  async getProjectReviews(projectId) {
    const { data } = await api.get(`/projects/${projectId}/review`);
    return data.data;
  },
  async submitReview(projectId, payload) {
    const { data } = await api.post(`/projects/${projectId}/review`, payload);
    return data.data;
  },
};
