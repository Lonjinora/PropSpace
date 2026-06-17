import { api } from './client.js';

export const propertiesApi = {
  list: (params, config = {}) =>
    api.get('/properties', { params, ...config }).then((r) => r.data),
  get: (id, config = {}) => api.get(`/properties/${id}`, config).then((r) => r.data.property),
  listMine: (config = {}) =>
    api.get('/properties/mine', config).then((r) => r.data.properties),
  create: (payload) => api.post('/properties', payload).then((r) => r.data.property),
  update: (id, payload) => api.put(`/properties/${id}`, payload).then((r) => r.data.property),
  remove: (id) => api.delete(`/properties/${id}`).then((r) => r.data),
};
