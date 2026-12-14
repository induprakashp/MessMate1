import api from './api';

export const mealService = {
  async getMeals(params = {}) {
    const { data } = await api.get('/meals', { params });
    return data.data;
  },
  async getTodaysMeals() {
    const { data } = await api.get('/meals/today');
    return data.data;
  },
  async getMealById(id) {
    const { data } = await api.get(`/meals/${id}`);
    return data.data.meal;
  },
  async createMeal(formData) {
    const { data } = await api.post('/meals', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.meal;
  },
  async updateMeal(id, formData) {
    const { data } = await api.put(`/meals/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.meal;
  },
  async deleteMeal(id) {
    const { data } = await api.delete(`/meals/${id}`);
    return data;
  },
};
