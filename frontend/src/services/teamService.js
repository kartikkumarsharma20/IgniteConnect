import api from './api';

export const teamService = {
  async listTeams(params = {}) {
    const { data } = await api.get('/teams', { params });
    return data.data;
  },
  async getTeamById(id) {
    const { data } = await api.get(`/teams/${id}`);
    return data.data;
  },
  async createTeam(payload) {
    const { data } = await api.post('/teams', payload);
    return data.data;
  },
  async updateTeam(id, payload) {
    const { data } = await api.put(`/teams/${id}`, payload);
    return data.data;
  },
  async deleteTeam(id) {
    const { data } = await api.delete(`/teams/${id}`);
    return data.data;
  },
  async inviteUser(teamId, payload) {
    const { data } = await api.post(`/teams/${teamId}/invite`, payload);
    return data.data;
  },
  async requestJoin(teamId) {
    const { data } = await api.post(`/teams/${teamId}/join-request`);
    return data.data;
  },
  async acceptMember(teamId, payload) {
    const { data } = await api.post(`/teams/${teamId}/accept-member`, payload);
    return data.data;
  },
  async removeMember(teamId, userId) {
    const { data } = await api.delete(`/teams/${teamId}/members/${userId}`);
    return data.data;
  },
  async getMyRequests() {
    const { data } = await api.get('/teams/requests/me');
    return data.data;
  },
};
