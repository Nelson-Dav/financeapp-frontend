import api from './axios';

export const reportsApi = {
  getDashboard: () => api.get('/reports/dashboard/'),
  getMonthly:   (year, month) => api.get('/reports/monthly/', { params: { year, month } }),
  getAlerts:    () => api.get('/reports/alerts/'),
};