import api from './api.js';

export const getDashboard = () => api.get('/dashboard/stats').then((r) => r.data.data);
