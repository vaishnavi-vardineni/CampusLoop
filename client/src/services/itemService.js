import api, { clean } from './api.js';

export const listItems = (params) => api.get('/items', { params: clean(params) }).then((r) => r.data.data);
export const myItems = () => api.get('/items/mine').then((r) => r.data.data.items);
export const getItem = (id) => api.get(`/items/${id}`).then((r) => r.data.data);
export const createItem = (payload) => api.post('/items', payload).then((r) => r.data.data.item);
export const updateItem = (id, payload) => api.put(`/items/${id}`, payload).then((r) => r.data.data.item);
export const deleteItem = (id) => api.delete(`/items/${id}`).then((r) => r.data.data);
export const setItemStatus = (id, status) => api.patch(`/items/${id}/status`, { status }).then((r) => r.data.data.item);
