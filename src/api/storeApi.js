import axios from 'axios'

const baseURL = (import.meta.env.DEV ? '' : import.meta.env.VITE_BACKEND_URL?.trim() || '').replace(/\/+$/, '')

const client = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

export const storeApi = {
  products: (params = {}) => client.get('/api/products', { params }).then(({ data }) => data),
  featured: () => client.get('/api/products/featured').then(({ data }) => data),
  bestSellers: () => client.get('/api/products/best-sellers').then(({ data }) => data),
  newArrivals: () => client.get('/api/products/new-arrivals').then(({ data }) => data),
  product: (slug) => client.get(`/api/products/${slug}`).then(({ data }) => data),
  categories: () => client.get('/api/categories').then(({ data }) => data),
  settings: () => client.get('/api/website/settings').then(({ data }) => data),
  reviews: (productId) => client.get(`/api/reviews/product/${productId}`).then(({ data }) => data),
  featuredReviews: () => client.get('/api/reviews/featured').then(({ data }) => data),
  review: (input) => client.post('/api/reviews', input).then(({ data }) => data),
  subscribe: (input) => client.post('/api/newsletter', input).then(({ data }) => data),
  unsubscribe: (input) => client.post('/api/newsletter/unsubscribe', input).then(({ data }) => data),
  contact: (input) => client.post('/api/contact', input).then(({ data }) => data),
  validateCoupon: (input) => client.post('/api/coupons/validate', input).then(({ data }) => data),
  checkout: (input) => client.post('/api/orders', input).then(({ data }) => data),
  track: (number, token) => client.get('/api/orders/track', { params: { number, token } }).then(({ data }) => data),
  adminLogin: (input) => client.post('/api/admin/login', input).then(({ data }) => data),
  adminLogout: (token) => client.post('/api/admin/logout', {}, { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  adminDashboard: (token) => client.get('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  adminOrders: (token) => client.get('/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  adminProducts: (token) => client.get('/api/admin/products', { params: { limit: 50 }, headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  adminGet: (token, path, config = {}) => client.get(`/api/admin/${path}`, { ...config, headers: { Authorization: `Bearer ${token}`, ...config.headers } }).then(({ data }) => data),
  adminPost: (token, path, input) => client.post(`/api/admin/${path}`, input, { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  adminPatch: (token, path, input) => client.patch(`/api/admin/${path}`, input, { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  adminDelete: (token, path) => client.delete(`/api/admin/${path}`, { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  updateOrderStatus: (token, id, status) => client.patch(`/api/admin/orders/${id}/status`, { status }, { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data),
  uploadProductImage: async (token, file) => {
    const signed = await client.get('/api/admin/cloudinary/signature', { headers: { Authorization: `Bearer ${token}` } }).then(({ data }) => data)
    const body = new FormData()
    body.append('file', file)
    body.append('api_key', signed.apiKey)
    body.append('timestamp', signed.timestamp)
    body.append('folder', signed.folder)
    body.append('signature', signed.signature)
    return axios.post(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, body).then(({ data }) => data.secure_url)
  },
}
