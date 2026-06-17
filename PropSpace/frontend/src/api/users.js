import { api } from './client.js';

export const usersApi = {
  getProfile: () => api.get('/users/me').then((r) => r.data.user),
  updateProfile: (payload) => api.put('/users/me', payload).then((r) => r.data.user),
  changePassword: (payload) => api.put('/users/me/password', payload).then((r) => r.data),
};
