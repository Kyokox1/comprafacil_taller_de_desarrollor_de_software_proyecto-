import api from './api'

const proveedorService = {
  async listar(params = {}) {
    const { data } = await api.get('/proveedores', { params })
    return data
  },

  async obtener(id) {
    const { data } = await api.get(`/proveedores/${id}`)
    return data
  },

  async crear(payload) {
    const { data } = await api.post('/proveedores', payload)
    return data
  },

  async actualizar(id, payload) {
    const { data } = await api.put(`/proveedores/${id}`, payload)
    return data
  },
}

export default proveedorService
