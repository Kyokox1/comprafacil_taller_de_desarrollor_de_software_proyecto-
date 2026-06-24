import api from './api'

const categoriaService = {
  async listar() {
    const { data } = await api.get('/categorias')
    return data
  },

  async crear(payload) {
    const { data } = await api.post('/categorias', payload)
    return data
  },

  async actualizar(id, payload) {
    const { data } = await api.put(`/categorias/${id}`, payload)
    return data
  },

  async eliminar(id) {
    const { data } = await api.delete(`/categorias/${id}`)
    return data
  },
}

export default categoriaService
