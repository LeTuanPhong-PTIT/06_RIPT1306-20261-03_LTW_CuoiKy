import { apiClient } from './apiClient';

export const userService = {
  async login(email, password) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    localStorage.setItem('online_exam_token', data.token);
    return data.user;
  },

  async register({ fullName, email, password, studentCode }) {
    const { data } = await apiClient.post('/auth/register', { fullName, email, password, studentCode });
    localStorage.setItem('online_exam_token', data.token);
    return data.user;
  },

  async getMe() {
    const { data } = await apiClient.get('/auth/me');
    return data.user;
  },

  async listUsers({ search = '', role = 'all' } = {}) {
    const { data } = await apiClient.get('/users', { params: { search, role } });
    return data.items;
  },

  async createUser(payload) {
    const { data } = await apiClient.post('/users', payload);
    return data;
  },

  async updateUser(userId, payload) {
    const { data } = await apiClient.patch(`/users/${userId}`, payload);
    return data;
  },

  async deleteUser(userId) {
    await apiClient.delete(`/users/${userId}`);
  },
};
