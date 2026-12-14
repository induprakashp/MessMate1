import api from './api';

export const dashboardService = {
  async getStudentDashboard() {
    const { data } = await api.get('/dashboard/student');
    return data.data;
  },
  async getManagementDashboard(params = {}) {
    const { data } = await api.get('/dashboard/management', { params });
    return data.data;
  },
  async getRatingsReport(params = {}) {
    const { data } = await api.get('/reports/ratings', { params });
    return data.data;
  },
  async downloadFeedbackCsv(params = {}) {
    const response = await api.get('/reports/feedback', {
      params: { ...params, format: 'csv' },
      responseType: 'blob',
    });
    return response.data;
  },
  async downloadComplaintsCsv(params = {}) {
    const response = await api.get('/reports/complaints', {
      params: { ...params, format: 'csv' },
      responseType: 'blob',
    });
    return response.data;
  },
};
