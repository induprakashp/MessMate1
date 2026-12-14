import api from './api';

export const feedbackService = {
  async submitFeedback(formData) {
    const { data } = await api.post('/feedback', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getMyFeedback(params = {}) {
    const { data } = await api.get('/feedback/my', { params });
    return data.data;
  },
  async getManagementFeedback(params = {}) {
    const { data } = await api.get('/feedback/management', { params });
    return data.data;
  },
  async getFeedbackById(id) {
    const { data } = await api.get(`/feedback/${id}`);
    return data.data.feedback;
  },
  async getAnalytics(params = {}) {
    const { data } = await api.get('/feedback/analytics', { params });
    return data.data;
  },
};
