import request from './request';

export const createClaim = (data) => request.post('/claims', data);
export const getMyClaims = () => request.get('/claims/mine');
export const getItemClaims = (itemId) => request.get(`/claims/item/${itemId}`);
export const handleClaim = (id, status) => request.put(`/claims/${id}`, { status });
