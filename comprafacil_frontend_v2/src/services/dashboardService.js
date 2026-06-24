import api from './api'

const dashboardService = {
  async kpis() {
    const { data } = await api.get('/dashboard/kpis')
    return data
  },

  async ventasSemana() {
    const { data } = await api.get('/dashboard/ventas-semana')
    return data
  },

  async ventasPorCategoria() {
    const { data } = await api.get('/dashboard/ventas-por-categoria')
    return data
  },
}

export default dashboardService
