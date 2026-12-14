import api from './api';

export const complaintService = {
  async createComplaint(formData) {
    const { data } = await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getMyComplaints(params = {}) {
    const { data } = await api.get('/complaints/my', { params });
    return data.data;
  },
  async getManagementComplaints(params = {}) {
    const { data } = await api.get('/complaints/management', { params });
    return data.data;
  },
  async getComplaintById(id) {
    const { data } = await api.get(`/complaints/${id}`);
    return data.data.complaint;
  },
  async updateComplaintStatus(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/status`, payload);
    return data;
  },
  async addResponse(id, message) {
    const { data } = await api.post(`/complaints/${id}/responses`, { message });
    return data;
  },
};
