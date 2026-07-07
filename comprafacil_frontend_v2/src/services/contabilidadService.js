import api from './api'

const contabilidadService = {
  async libroDiario(params = {}) {
    const { data } = await api.get('/contabilidad/libro-diario', { params })
    return data
  },

  async libroMayor(params = {}) {
    const { data } = await api.get('/contabilidad/libro-mayor', { params })
    return data
  },

  async balanceGeneral() {
    const { data } = await api.get('/contabilidad/balance-general')
    return data
  },

  async anulados(params = {}) {
    const { data } = await api.get('/contabilidad/anulados', { params })
    return data
  },
}

export default contabilidadService
