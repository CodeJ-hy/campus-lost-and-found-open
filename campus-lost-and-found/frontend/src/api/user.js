import request from './request';

export const updateProfile = (data) => request.put('/users/profile', data);
export const updatePassword = (data) => request.put('/users/password', data);
export const getUsers = (params) => request.get('/users', { params });
export const updateUserStatus = (id, status) => request.put(`/users/${id}/status`, { status });
export const updateUserRole = (id, role) => request.put(`/users/${id}/role`, { role });
