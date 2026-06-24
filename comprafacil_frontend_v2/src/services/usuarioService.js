import api from './api'

const usuarioService = {
  async listar(params = {}) {
    const { data } = await api.get('/usuarios', { params })
    return data
  },

  async crear(payload) {
    const { data } = await api.post('/auth/register', payload)
    return data
  },

  async actualizar(id, payload) {
    const { data } = await api.put(`/usuarios/${id}`, payload)
    return data
  },

  async desactivar(id) {
    const { data } = await api.patch(`/usuarios/${id}/desactivar`)
    return data
  },

  async reactivar(id) {
    const { data } = await api.patch(`/usuarios/${id}/reactivar`)
    return data
  },
}

export default usuarioService
