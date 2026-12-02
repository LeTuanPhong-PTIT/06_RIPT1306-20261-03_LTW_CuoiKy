import { apiClient } from './apiClient';

export const bankService = {
  async listSubjects() {
    const { data } = await apiClient.get('/subjects');
    return data.items;
  },

  async createSubject(payload) {
    const { data } = await apiClient.post('/subjects', payload);
    return data;
  },

  async updateSubject(subjectId, payload) {
    const { data } = await apiClient.patch(`/subjects/${subjectId}`, payload);
    return data;
  },

  async deleteSubject(subjectId) {
    await apiClient.delete(`/subjects/${subjectId}`);
  },

  async listQuestions(subjectId, difficulty = 'all', search = '') {
    const { data } = await apiClient.get('/questions', { params: { subjectId, difficulty, search } });
    return data.items;
  },

  async saveQuestion(payload) {
    if (payload.id) {
      const { data } = await apiClient.patch(`/questions/${payload.id}`, payload);
      return data;
    }
    const { data } = await apiClient.post('/questions', payload);
    return data;
  },

  async deleteQuestion(questionId) {
    await apiClient.delete(`/questions/${questionId}`);
  },

  async importQuestionsFile(subjectId, file) {
    const formData = new FormData();
    formData.append('subjectId', subjectId);
    formData.append('file', file);
    const { data } = await apiClient.post('/questions/import', formData);
    return data.importedCount;
  },
};
