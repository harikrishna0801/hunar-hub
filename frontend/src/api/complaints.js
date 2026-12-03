import api from './axios';

export const createComplaint = (data) => api.post('/complaints', data);
export const getMyComplaints = () => api.get('/complaints/my');
export const getAdminComplaints = (params) => api.get('/admin/complaints', { params });
export const updateComplaint = (id, data) => api.patch(`/admin/complaints/${id}`, data);
export const getAdminOrders = (params) => api.get('/admin/orders', { params });
export const getAdminServiceRequests = (params) => api.get('/admin/service-requests', { params });
export const getAdminReviews = (params) => api.get('/admin/reviews', { params });
export const deleteAdminReview = (id) => api.delete(`/admin/reviews/${id}`);
export const getAdminAnalytics = () => api.get('/admin/analytics');
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);
export const updateSkill = (id, data) => api.put(`/admin/skills/${id}`, data);
export const deleteSkill = (id) => api.delete(`/admin/skills/${id}`);
