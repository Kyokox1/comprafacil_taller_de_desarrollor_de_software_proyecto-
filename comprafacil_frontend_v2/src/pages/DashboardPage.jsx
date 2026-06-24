import { DollarSign, TrendingUp, AlertTriangle, ShoppingBag } from 'lucide-react'
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import StatCard from '../components/ui/StatCard'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import { useApi } from '../hooks/useApi'
import dashboardService from '../services/dashboardService'
import ventaService from '../services/ventaService'
import { formatCurrency } from '../utils/helpers'

const PIE_COLORS = ['#006c49', '#3755c3', '#10b981', '#f59e0b', '#a43a3a']

function LoadingCard() {
  return <div className="card p-5 animate-pulse"><div className="h-4 bg-surface-container rounded w-1/2 mb-3" /><div className="h-8 bg-surface-container rounded w-1/3" /></div>
}

export default function DashboardPage() {
  const { data: kpis, loading: kLoading } = useApi(() => dashboardService.kpis())
  const { data: semana, loading: sLoading } = useApi(() => dashboardService.ventasSemana())
  const { data: categorias } = useApi(() => dashboardService.ventasPorCategoria())
  const { data: recientesData } = useApi(() => ventaService.recientes(5))

  const recientes = recientesData || []

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kLoading ? (
          [1,2,3,4].map(i => <LoadingCard key={i} />)
        ) : (
          <>
            <StatCard title="Ventas Hoy" value={formatCurrency(kpis?.ventas_hoy || 0)}
              trend={kpis?.crecimiento_vs_ayer} trendLabel="vs ayer" icon={DollarSign} color="primary" />
            <StatCard title="Ventas del Mes" value={formatCurrency(kpis?.ventas_mes || 0)}
              subtitle="Este mes" icon={TrendingUp} color="blue" />
            <StatCard title="Alertas de Stock" value={kpis?.alertas_stock || 0}
              subtitle="productos bajo mínimo" icon={AlertTriangle} color="amber" />
            <StatCard title="Transacciones" value={kpis?.transacciones_hoy || 0}
              subtitle="hoy" icon={ShoppingBag} color="primary" />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader title="Ventas de la Semana" subtitle="Últimos 7 días (Bs)" />
          {sLoading ? (
            <div className="h-[220px] flex items-center justify-center text-on-surface-variant text-sm">Cargando...</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={semana || []} margin={{ top: 0, right: 0, bottom: 0, left: -10 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#006c49" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#006c49" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6eeff" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #bbcabf', fontSize: 13 }}
                  formatter={v => [`Bs ${(+v).toLocaleString()}`, 'Ventas']} />
                <Area type="monotone" dataKey="sales" stroke="#006c49" strokeWidth={2.5}
                  fill="url(#salesGrad)" dot={{ fill: '#006c49', r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <CardHeader title="Ventas por Categoría" subtitle="Este mes" />
          {categorias?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categorias} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  dataKey="value" paddingAngle={3}>
                  {(categorias || []).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={v => [`${v}%`, 'Participación']} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-on-surface-variant text-sm">
              Sin datos de ventas aún
            </div>
          )}
        </Card>
      </div>

      {/* Transacciones recientes */}
      <Card>
        <CardHeader title="Transacciones Recientes" subtitle="Últimas ventas del día" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-outline-variant">
                {['Código', 'Método', 'Items', 'Total', 'Fecha', 'Estado'].map(h => (
                  <th key={h} className="table-header pb-3 text-left pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recientes.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-on-surface-variant text-sm">Sin ventas registradas hoy</td></tr>
              ) : recientes.map(v => (
                <tr key={v.id} className="table-row">
                  <td className="py-3 pr-4 font-mono text-xs text-on-surface-variant">{v.txn_codigo}</td>
                  <td className="py-3 pr-4 capitalize">{v.metodo_pago}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{v.detalles?.length ?? '—'}</td>
                  <td className="py-3 pr-4 font-semibold">{formatCurrency(v.total)}</td>
                  <td className="py-3 pr-4 text-xs text-on-surface-variant">
                    {new Date(v.fecha_venta).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={v.estado === 'completado' ? 'success' : 'error'}>
                      {v.estado === 'completado' ? '✓ Completado' : '✕ Anulado'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
