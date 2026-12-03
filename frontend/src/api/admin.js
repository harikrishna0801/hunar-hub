import api from './axios';

export const getAnalytics = () => api.get('/admin/analytics');
export const getUsers = (params) => api.get('/admin/users', { params });
export const toggleUserStatus = (id) => api.patch(`/admin/users/${id}/toggle`);
export const getAdminEntrepreneurs = (params) => api.get('/admin/entrepreneurs', { params });
export const verifyEntrepreneur = (id, status) => api.patch(`/admin/entrepreneurs/${id}/verify`, { status });
export const getCategories = () => api.get('/admin/categories');
export const createCategory = (data) => api.post('/admin/categories', data);
export const getComplaints = (params) => api.get('/admin/complaints', { params });
export const updateComplaint = (id, data) => api.patch(`/admin/complaints/${id}`, data);
