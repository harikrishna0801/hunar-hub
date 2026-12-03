import api from './axios';

export const createRequest = (data) => api.post('/service-requests', data);
export const getCustomerRequests = (params) => api.get('/service-requests/customer', { params });
export const getEntrepreneurRequests = (params) => api.get('/service-requests/entrepreneur', { params });
export const getRequestById = (id) => api.get(`/service-requests/${id}`);
export const updateRequestStatus = (id, data) => api.patch(`/service-requests/${id}/status`, data);
export const cancelRequest = (id) => api.patch(`/service-requests/${id}/cancel`);
