import api from './api.js';

export const getProfile = () => api.get('/users/me').then((r) => r.data.data);
export const updateProfile = (payload) => api.put('/users/me', payload).then((r) => r.data.data.user);
