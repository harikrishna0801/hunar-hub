import api from './axios';

export const checkout = (data) => api.post('/orders/checkout', data);
export const getCustomerOrders = (params) => api.get('/orders/customer', { params });
export const getEntrepreneurOrders = (params) => api.get('/orders/entrepreneur', { params });
export const getEarnings = () => api.get('/orders/entrepreneur/earnings');
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const cancelOrder = (id) => api.patch(`/orders/${id}/cancel`);
