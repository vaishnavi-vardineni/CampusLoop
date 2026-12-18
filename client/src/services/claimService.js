import api, { clean } from './api.js';

export const submitClaim = (itemId, message) => api.post('/claims', { itemId, message }).then((r) => r.data.data.claim);
export const myClaims = () => api.get('/claims/mine').then((r) => r.data.data.claims);
export const incomingClaims = (status) =>
  api.get('/claims/incoming', { params: clean({ status }) }).then((r) => r.data.data.claims);
export const decideClaim = (id, decision, note) =>
  api.patch(`/claims/${id}/decision`, { decision, note }).then((r) => r.data.data.claim);
export const withdrawClaim = (id) => api.delete(`/claims/${id}`).then((r) => r.data.data);
