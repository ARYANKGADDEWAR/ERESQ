import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Response interceptor – surface backend error messages
api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.message || err.message || 'Something went wrong'
    // Don't toast 401 — handled by AuthContext redirect
    if (err.response?.status !== 401) {
      toast.error(msg, { duration: 4000 })
    }
    return Promise.reject(err)
  }
)

// ─── Auth ────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.patch('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
}

// ─── Resources ───────────────────────────────────────────
export const resourceAPI = {
  getNearby: (params) => api.get('/resources/nearby', { params }),
}

// ─── Blood Donors ─────────────────────────────────────────
export const donorAPI = {
  getAll: (params) => api.get('/donors', { params }),
  getNearby: (params) => api.get('/donors/nearby', { params }),
  register: (data) => api.post('/donors', data),
  updateAvailability: (available) => api.patch('/donors/availability', { available }),
  requestDonor: (donorId, data) => api.post(`/donors/${donorId}/request`, data),
}

// ─── Ambulances ───────────────────────────────────────────
export const ambulanceAPI = {
  getNearby: (params) => api.get('/ambulances/nearby', { params }),
  getAll: (params) => api.get('/ambulances', { params }),
  updateStatus: (status) => api.patch('/ambulances/status', { status }),
  updateLocation: (lat, lng) => api.patch('/ambulances/location', { lat, lng }),
  acceptRequest: (requestId) => api.post(`/ambulances/requests/${requestId}/accept`),
  completeTrip: (tripId) => api.patch(`/ambulances/trips/${tripId}/complete`),
  getTrips: () => api.get('/ambulances/trips'),
}

// ─── Hospitals ────────────────────────────────────────────
export const hospitalAPI = {
  getNearby: (params) => api.get('/hospitals/nearby', { params }),
  getAll: (params) => api.get('/hospitals', { params }),
  getById: (id) => api.get(`/hospitals/${id}`),
  updateAvailability: (data) => api.patch('/hospitals/availability', data),
}

// ─── Oxygen ───────────────────────────────────────────────
export const oxygenAPI = {
  getNearby: (params) => api.get('/oxygen/nearby', { params }),
  getAll: (params) => api.get('/oxygen', { params }),
  register: (data) => api.post('/oxygen', data),
  updateStock: (data) => api.patch('/oxygen/stock', data),
  requestCylinder: (supplierId, data) => api.post(`/oxygen/${supplierId}/request`, data),
}

// ─── SOS ──────────────────────────────────────────────────
export const sosAPI = {
  create: (data) => api.post('/sos', data),
  getHistory: (params) => api.get('/sos/history', { params }),
  getActive: () => api.get('/sos/active'),
  updateStatus: (id, status) => api.patch(`/sos/${id}/status`, { status }),
  addReview: (id, data) => api.post(`/sos/${id}/review`, data),
}

// ─── Notifications ────────────────────────────────────────
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
}

// ─── Admin ────────────────────────────────────────────────
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  verifyResource: (type, id) => api.patch(`/admin/verify/${type}/${id}`),
  rejectResource: (type, id, reason) => api.patch(`/admin/reject/${type}/${id}`, { reason }),
  getAnalytics: () => api.get('/admin/analytics'),
  getPendingVerifications: () => api.get('/admin/verifications/pending'),
  getSOSRequests: (params) => api.get('/admin/sos', { params }),
}

export default api
