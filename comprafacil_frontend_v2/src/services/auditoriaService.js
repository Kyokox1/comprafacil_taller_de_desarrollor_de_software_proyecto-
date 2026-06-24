import api from './api'

const auditoriaService = {
  async listar(params = {}) {
    const { data } = await api.get('/auditoria', { params })
    return data
  },

  async resumen() {
    const { data } = await api.get('/auditoria/resumen')
    return data
  },
}

export default auditoriaService
