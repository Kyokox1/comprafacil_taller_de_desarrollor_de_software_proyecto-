import api from './api'

const productoService = {
  // GET /api/productos?search=&categoria_id=&estado=&stock_bajo=
  async listar(params = {}) {
    const { data } = await api.get('/productos', { params })
    return data
  },

  // GET /api/productos/{id}
  async obtener(id) {
    const { data } = await api.get(`/productos/${id}`)
    return data
  },

  // POST /api/productos
  async crear(payload) {
    const { data } = await api.post('/productos', payload)
    return data
  },

  // PUT /api/productos/{id}
  async actualizar(id, payload) {
    const { data } = await api.put(`/productos/${id}`, payload)
    return data
  },

  // PATCH /api/productos/{id}/dar-de-baja
  async darDeBaja(id, motivo) {
    const { data } = await api.patch(`/productos/${id}/dar-de-baja`, { motivo })
    return data
  },

  // PATCH /api/productos/{id}/reactivar
  async reactivar(id) {
    const { data } = await api.patch(`/productos/${id}/reactivar`)
    return data
  },

  // GET /api/productos/alertas
  async alertas() {
    const { data } = await api.get('/productos/alertas')
    return data
  },
}

export default productoService
