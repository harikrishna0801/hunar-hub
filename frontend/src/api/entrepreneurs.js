import api from './axios';

export const getEntrepreneurs = (params) => api.get('/entrepreneurs', { params });
export const getEntrepreneurById = (id) => api.get(`/entrepreneurs/${id}`);
export const getMyProfile = () => api.get('/entrepreneurs/me/profile');
export const updateMyProfile = (data) => api.put('/entrepreneurs/me/profile', data);
export const addSkill = (skill_id) => api.post('/entrepreneurs/me/skills', { skill_id });
export const removeSkill = (skillId) => api.delete(`/entrepreneurs/me/skills/${skillId}`);
