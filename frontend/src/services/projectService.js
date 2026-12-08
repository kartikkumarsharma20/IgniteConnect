import api from './api';

export const projectService = {
  async listProjects(params = {}) {
    const { data } = await api.get('/projects', { params });
    return data.data;
  },
  async getTeamProjects(teamId) {
    const { data } = await api.get(`/projects/team/${teamId}`);
    return data.data;
  },
  async getProjectById(id) {
    const { data } = await api.get(`/projects/${id}`);
    return data.data;
  },
  async createProject(payload) {
    const { data } = await api.post('/projects', payload);
    return data.data;
  },
  async updateProject(id, payload) {
    const { data } = await api.put(`/projects/${id}`, payload);
    return data.data;
  },
  async deleteProject(id) {
    const { data } = await api.delete(`/projects/${id}`);
    return data.data;
  },
  async updateProjectStatus(id, status) {
    const { data } = await api.put(`/projects/${id}/status`, { status });
    return data.data;
  },
  async getProjectTasks(projectId) {
    const { data } = await api.get(`/projects/${projectId}/tasks`);
    return data.data;
  },
  async createTask(projectId, payload) {
    const { data } = await api.post(`/projects/${projectId}/tasks`, payload);
    return data.data;
  },
  async updateTask(taskId, payload) {
    const { data } = await api.put(`/tasks/${taskId}`, payload);
    return data.data;
  },
  async updateTaskStatus(taskId, status) {
    const { data } = await api.put(`/tasks/${taskId}/status`, { status });
    return data.data;
  },
  async assignTask(taskId, assignedTo) {
    const { data } = await api.put(`/tasks/${taskId}/assign`, { assignedTo });
    return data.data;
  },
  async deleteTask(taskId) {
    const { data } = await api.delete(`/tasks/${taskId}`);
    return data.data;
  },
  async getProjectFiles(projectId) {
    const { data } = await api.get(`/projects/${projectId}/files`);
    return data.data;
  },
  async uploadFile(projectId, file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post(`/projects/${projectId}/files`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
    return data.data;
  },
  async deleteFile(fileId) {
    const { data } = await api.delete(`/files/${fileId}`);
    return data.data;
  },
  async getShowcaseProjects() {
    const { data } = await api.get('/showcase/projects');
    return data.data;
  },
  async getShowcaseProjectById(id) {
    const { data } = await api.get(`/showcase/projects/${id}`);
    return data.data;
  },
};
