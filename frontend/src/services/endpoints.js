import api from './api'

export const authAPI = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
  register: (username, password, email) =>
    api.post('/auth/register', { username, password, email }),
}

export const productAPI = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  getBySku: (sku) => api.get(`/products/sku/${sku}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
}

export const transactionAPI = {
  getAll: () => api.get('/transactions'),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  addItem: (transactionId, data) =>
    api.post(`/transactions/${transactionId}/items`, data),
  removeItem: (transactionId, itemId) =>
    api.delete(`/transactions/${transactionId}/items/${itemId}`),
  complete: (transactionId) =>
    api.patch(`/transactions/${transactionId}/complete`),
}
