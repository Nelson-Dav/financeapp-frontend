import api from './axios';

export const budgetsApi = {
  getAll: () => api.get('/budgets/'),
  create: (data) => api.post('/budgets/', data),
  update: (id, data) => api.put(`/budgets/${id}/`, data),
  delete: (id) => api.delete(`/budgets/${id}/`),
};

export const debtsApi = {
  getAll: () => api.get('/debts/'),
  create: (data) => api.post('/debts/', data),
  update: (id, data) => api.put(`/debts/${id}/`, data),
  delete: (id) => api.delete(`/debts/${id}/`),
};