import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// ─── Request interceptor: adjunta el token en cada petición ─────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('comprafacil_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ─── Response interceptor: manejo global de errores ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token expirado o inválido → redirigir al login
    if (error.response?.status === 401) {
      localStorage.removeItem('comprafacil_token')
      localStorage.removeItem('comprafacil_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
