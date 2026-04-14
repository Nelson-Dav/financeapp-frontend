import api from './axios';

export const transactionsApi = {
  getAll:    (params) => api.get('/transactions/', { params }),
  create:    (data)   => api.post('/transactions/', data),
  update:    (id, data) => api.put(`/transactions/${id}/`, data),
  delete:    (id)     => api.delete(`/transactions/${id}/`),
};

export const categoriesApi = {
  getAll: () => api.get('/categories/'),
  create: (data) => api.post('/categories/', data),
};