import api from './api'

const ventaService = {
  // POST /api/ventas  — crear venta desde el POS
  async crear(payload) {
    // payload = { metodo_pago, monto_recibido, items: [{producto_id, cantidad}] }
    const { data } = await api.post('/ventas', payload)
    return data
  },

  // GET /api/ventas
  async listar(params = {}) {
    const { data } = await api.get('/ventas', { params })
    return data
  },

  // GET /api/ventas/{id}
  async obtener(id) {
    const { data } = await api.get(`/ventas/${id}`)
    return data
  },

  // PATCH /api/ventas/{id}/anular
  async anular(id, motivo, detalle_motivo = null) {
    const { data } = await api.patch(`/ventas/${id}/anular`, { motivo, detalle_motivo })
    return data
  },

  // GET /api/ventas/recientes
  async recientes(limit = 5) {
    const { data } = await api.get('/ventas/recientes', { params: { limit } })
    return data
  },
}

export default ventaService
