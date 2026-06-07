import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api'
const api = axios.create({ baseURL: API_BASE })

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete api.defaults.headers.common.Authorization
}

export default api
// Initialize auth header from saved token so requests made before React mounts include it
try {
  const saved = localStorage.getItem('ct_token')
  if (saved) api.defaults.headers.common.Authorization = `Bearer ${saved}`
} catch (e) {
  // ignore
}

// Redirect to login on 401 and clear stored auth
api.interceptors.response.use(
  res => res,
  err => {
    if (err?.response?.status === 401) {
      try {
        localStorage.removeItem('ct_user')
        localStorage.removeItem('ct_token')
      } catch (e) {}
      // Navigate to login page
      if (typeof window !== 'undefined') window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)