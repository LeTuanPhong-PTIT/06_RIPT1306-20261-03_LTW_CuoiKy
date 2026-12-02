import { apiClient } from './apiClient';

export const examService = {
  async listExams({ search = '', mode = 'lobby' } = {}) {
    const { data } = await apiClient.get('/exams', { params: { search, mode } });
    return data.items;
  },

  async getExamById(examId) {
    const exams = await this.listExams({ mode: 'manage' });
    return exams.find((e) => e.id === examId) || null;
  },

  async createExam(payload) {
    const { data } = await apiClient.post('/exams', payload);
    return data;
  },

  async updateExam(examId, payload) {
    const { data } = await apiClient.patch(`/exams/${examId}`, payload);
    return data;
  },

  async deleteExam(examId) {
    await apiClient.delete(`/exams/${examId}`);
  },

  async startAttempt(examId) {
    const { data } = await apiClient.post(`/submissions/exams/${examId}/start`);
    return data;
  },

  async submitAttempt({ submissionId, answers, tabSwitchCount }) {
    const { data } = await apiClient.post(`/submissions/${submissionId}/submit`, { answers, tabSwitchCount });
    return data;
  },

  async getMyHistory() {
    const { data } = await apiClient.get('/submissions/me');
    return data.items;
  },

  async getAnalytics(examId, { page = 1, limit = 5, sortBy = 'score', order = 'desc' } = {}) {
    const { data } = await apiClient.get(`/exams/${examId}/analytics`, {
      params: { page, limit, sortBy, order },
    });
    return data;
  },
};
