import api from './api'

const movimientoService = {
  async listar(params = {}) {
    const { data } = await api.get('/movimientos', { params })
    return data
  },
}

export default movimientoService
