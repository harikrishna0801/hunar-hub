import api from './axios';

export const createReview = (data) => api.post('/reviews', data);
export const getEntrepreneurReviews = (id) => api.get(`/reviews/entrepreneur/${id}`);
export const getMyReviews = () => api.get('/reviews/my');
