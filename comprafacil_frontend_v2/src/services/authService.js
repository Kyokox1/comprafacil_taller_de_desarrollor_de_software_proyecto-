import api from './api'

const authService = {
  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    // Guardar token y usuario en localStorage
    localStorage.setItem('comprafacil_token', data.token)
    localStorage.setItem('comprafacil_user', JSON.stringify(data.usuario))
    return data
  },

  async logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      localStorage.removeItem('comprafacil_token')
      localStorage.removeItem('comprafacil_user')
    }
  },

  async me() {
    const { data } = await api.get('/auth/me')
    return data
  },

  async register(payload) {
    const { data } = await api.post('/auth/register', payload)
    return data
  },

  getStoredUser() {
    try {
      const raw = localStorage.getItem('comprafacil_user')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  getToken() {
    return localStorage.getItem('comprafacil_token')
  },

  isAuthenticated() {
    return !!this.getToken()
  },
}

export default authService
