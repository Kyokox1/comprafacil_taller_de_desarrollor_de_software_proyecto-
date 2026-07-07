import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import Card, { CardHeader } from '../components/ui/Card'
import { useApi } from '../hooks/useApi'
import dashboardService from '../services/dashboardService'
import ventaService from '../services/ventaService'
import productoService from '../services/productoService'
import movimientoService from '../services/movimientoService'
import contabilidadService from '../services/contabilidadService'
import {
  generarPdfReporteVentas,
  generarPdfReporteInventario,
  generarPdfReporteMovimientos,
  generarPdfReporteContabilidad,
} from '../services/pdfService'
import { formatCurrency } from '../utils/helpers'

function KpiCard({ label, value, sub, borderColor }) {
  return (
    <div className={`card p-5 border-t-4 ${borderColor}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{label}</p>
      <p className="text-2xl font-bold text-on-surface mt-1">{value}</p>
      {sub && <p className="text-xs text-on-surface-variant mt-1">{sub}</p>}
    </div>
  )
}

function Skeleton() {
  return <div className="card p-5 animate-pulse h-24 bg-surface-container" />
}

export default function ReportsPage() {
  const [generando, setGenerando] = useState(null)

  const { data: kpis, loading: kLoading } = useApi(() => dashboardService.kpis())
  const { data: semana, loading: sLoading } = useApi(() => dashboardService.ventasSemana())
  const { data: ventas, loading: vLoading } = useApi(() => ventaService.listar({ estado: 'completado', per_page: 100 }))

  const handleExportar = async (tipo) => {
    setGenerando(tipo)
    try {
      if (tipo === 'ventas') {
        const res = await ventaService.listar({ per_page: 500 })
        generarPdfReporteVentas(res?.data || res || [])
      } else if (tipo === 'inventario') {
        const res = await productoService.listar({ per_page: 500 })
        generarPdfReporteInventario(res?.data || res || [])
      } else if (tipo === 'movimientos') {
        const res = await movimientoService.listar({ per_page: 500 })
        generarPdfReporteMovimientos(res?.data || res || [])
      } else if (tipo === 'contabilidad') {
        const [libroDiario, balance] = await Promise.all([
          contabilidadService.libroDiario(),
          contabilidadService.balanceGeneral(),
        ])
        generarPdfReporteContabilidad(libroDiario, balance)
      }
    } catch (err) {
      console.error('Error generando el reporte:', err)
      alert('No se pudo generar el reporte. Intenta nuevamente.')
    } finally {
      setGenerando(null)
    }
  }

  // Calcular top productos desde el detalle de las ventas
  const topProductos = (() => {
    const ventasList = ventas?.data || ventas || []
    const mapa = {}
    ventasList.forEach(v => {
      (v.detalles || []).forEach(d => {
        const nombre = d.producto?.nombre || 'Producto'
        if (!mapa[nombre]) mapa[nombre] = { nombre, unidades: 0, ingresos: 0 }
        mapa[nombre].unidades += d.cantidad
        mapa[nombre].ingresos += parseFloat(d.subtotal_detalle)
      })
    })
    return Object.values(mapa).sort((a, b) => b.ingresos - a.ingresos).slice(0, 5)
  })()

  const maxIngreso = topProductos[0]?.ingresos || 1

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kLoading ? [1,2,3,4].map(i => <Skeleton key={i} />) : (
          <>
            <KpiCard label="Ingresos del Mes" value={formatCurrency(kpis?.ventas_mes || 0)} sub="Este mes" borderColor="border-primary" />
            <KpiCard label="Transacciones" value={(kpis?.transacciones_hoy || 0).toLocaleString()} sub="Hoy" borderColor="border-secondary" />
            <KpiCard label="Ventas Hoy" value={formatCurrency(kpis?.ventas_hoy || 0)} sub={`${kpis?.crecimiento_vs_ayer > 0 ? '+' : ''}${kpis?.crecimiento_vs_ayer || 0}% vs ayer`} borderColor="border-primary" />
            <KpiCard label="Alertas de Stock" value={kpis?.alertas_stock || 0} sub="productos bajo mínimo" borderColor="border-secondary" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de ventas semana */}
        <Card className="lg:col-span-2">
          <CardHeader title="Ventas de la Semana" subtitle="Últimos 7 días (Bs)" />
          {sLoading ? (
            <div className="h-[260px] flex items-center justify-center text-on-surface-variant text-sm">Cargando...</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={semana || []} margin={{ top: 0, right: 0, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6eeff" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #bbcabf', fontSize: 13 }}
                  formatter={v => [`Bs ${(+v).toLocaleString()}`, 'Ventas']} />
                <Bar dataKey="sales" name="Ventas" fill="#006c49" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Top 5 productos */}
        <Card>
          <CardHeader title="Top 5 Productos" subtitle="Por ingresos" />
          {vLoading ? (
            <div className="space-y-3 mt-2">{[1,2,3,4,5].map(i => <div key={i} className="animate-pulse h-10 bg-surface-container rounded" />)}</div>
          ) : topProductos.length === 0 ? (
            <p className="text-sm text-on-surface-variant text-center py-8">Sin ventas registradas</p>
          ) : (
            <div className="space-y-4 mt-2">
              {topProductos.map((p, i) => (
                <div key={p.nombre} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-surface-container text-xs font-bold text-on-surface-variant flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-on-surface truncate">{p.nombre}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-surface-container rounded-full">
                        <div className="h-1.5 bg-primary rounded-full"
                          style={{ width: `${(p.ingresos / maxIngreso) * 100}%` }} />
                      </div>
                      <span className="text-xs text-on-surface-variant shrink-0">{p.unidades} u.</span>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-on-surface shrink-0">{formatCurrency(p.ingresos)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Exportar */}
      <Card>
        <CardHeader title="Exportar Reportes" subtitle="Descarga informes en formato PDF" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { id: 'ventas', label: 'Reporte de Ventas', icon: '📊' },
            { id: 'inventario', label: 'Inventario', icon: '📦' },
            { id: 'movimientos', label: 'Movimientos', icon: '📋' },
            { id: 'contabilidad', label: 'Contabilidad', icon: '📒' },
          ].map(r => (
            <button key={r.id} onClick={() => handleExportar(r.id)} disabled={generando === r.id}
              data-testid={`export-report-${r.id}`}
              className="flex items-center gap-3 p-4 border border-outline-variant rounded-lg hover:border-primary hover:bg-[#f0fdf9] transition-all text-left disabled:opacity-60 disabled:cursor-wait">
              <span className="text-2xl">{r.icon}</span>
              <div>
                <p className="text-sm font-medium text-on-surface">{r.label}</p>
                <p className="text-xs text-on-surface-variant flex items-center gap-1">
                  {generando === r.id
                    ? <><Loader2 size={11} className="animate-spin" /> Generando...</>
                    : <><Download size={11} /> PDF</>}
                </p>
              </div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  )
}
