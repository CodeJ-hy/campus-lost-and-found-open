import request from './request';

export const getItems = (params) => request.get('/items', { params });
export const getItemDetail = (id) => request.get(`/items/${id}`);
export const createItem = (data) => request.post('/items', data);
export const updateItem = (id, data) => request.put(`/items/${id}`, data);
export const deleteItem = (id) => request.delete(`/items/${id}`);
export const getMyItems = (params) => request.get('/items/mine/list', { params });
export const updateItemStatus = (id, status) => request.put(`/items/${id}/status`, { status });
export const getPendingItems = () => request.get('/items/admin/pending');
export const auditItem = (id, data) => request.put(`/items/${id}/audit`, data);
export const getAdminItems = (params) => request.get('/items/admin/list', { params });
