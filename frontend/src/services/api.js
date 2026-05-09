import axios from 'axios'
import { store } from '../store/store'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = store.getState().auth.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  async err => {
    if (err.response?.status === 401) {
      const refreshToken = store.getState().auth.refreshToken
      if (refreshToken) {
        try {
          const res = await axios.post('/api/auth/refresh', { refreshToken })
          const { setCredentials } = await import('../store/authSlice')
          store.dispatch(setCredentials(res.data.data))
          err.config.headers.Authorization = `Bearer ${res.data.data.accessToken}`
          return api(err.config)
        } catch { /* refresh failed, will redirect */ }
      }
    }
    return Promise.reject(err)
  }
)

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
}

// User
export const userAPI = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  getAddresses: () => api.get('/users/addresses'),
  addAddress: (data) => api.post('/users/addresses', data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`),
  getAllUsers: () => api.get('/admin/users'),
  banUser: (id) => api.put(`/admin/users/${id}/ban`),
  unbanUser: (id) => api.put(`/admin/users/${id}/unban`),
}

// Products
export const productAPI = {
  getAll: (page = 0, size = 12) => api.get(`/products?page=${page}&size=${size}`),
  getOne: (id) => api.get(`/products/${id}`),
  search: (params) => api.get('/products/search', { params }),
  getCategories: () => api.get('/categories'),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  getReviews: (id) => api.get(`/products/${id}/reviews`),
  addReview: (id, data) => api.post(`/products/${id}/reviews`, data),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/admin/products/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
}

// Orders
export const orderAPI = {
  getCart: () => api.get('/cart'),
  addToCart: (data) => api.post('/cart/items', data),
  updateCartItem: (id, quantity) => api.put(`/cart/items/${id}`, { quantity }),
  removeCartItem: (id) => api.delete(`/cart/items/${id}`),
  checkout: () => api.post('/orders/checkout'),
  getMyOrders: () => api.get('/orders/my'),
  getOrder: (id) => api.get(`/orders/${id}`),
  cancelOrder: (id) => api.put(`/orders/${id}/cancel`),
  getAllOrders: () => api.get('/admin/orders'),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
}

// Payments
export const paymentAPI = {
  pay: (data) => api.post('/payments/pay', data),
  getMyPayments: () => api.get('/payments/my'),
  getAllPayments: () => api.get('/admin/payments'),
}

// Notifications
export const notificationAPI = {
  getMyNotifications: () => api.get('/notifications/my'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  getUnreadCount: () => api.get('/notifications/unread-count'),
}

export default api
