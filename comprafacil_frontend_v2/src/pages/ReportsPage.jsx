import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import Card, { CardHeader } from '../components/ui/Card'
import { reportKPIs, monthlyRevenueData, topProducts } from '../data/mockData'
import { formatCurrency } from '../utils/helpers'

const kpiCards = [
  { label: 'Ingresos del Mes', value: formatCurrency(reportKPIs.monthRevenue), sub: 'Mayo 2026', color: 'border-primary' },
  { label: 'Transacciones', value: reportKPIs.totalTransactions.toLocaleString(), sub: 'Total del mes', color: 'border-secondary' },
  { label: 'Ticket Promedio', value: formatCurrency(reportKPIs.avgTicket), sub: 'Por transacción', color: 'border-primary' },
  { label: 'Rotación de Stock', value: `${reportKPIs.stockRotation}x`, sub: 'Índice mensual', color: 'border-secondary' },
]

export default function ReportsPage() {
  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map(k => (
          <div key={k.label} className={`card p-5 border-t-4 ${k.color}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{k.label}</p>
            <p className="text-2xl font-bold text-on-surface mt-1">{k.value}</p>
            <p className="text-xs text-on-surface-variant mt-1">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue vs Cost chart */}
        <Card className="lg:col-span-2">
          <CardHeader title="Ingresos vs Costos" subtitle="Últimos 5 meses (Bs)" />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyRevenueData} margin={{ top: 0, right: 0, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6eeff" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid #bbcabf', fontSize: 13 }}
                formatter={v => [`Bs ${v.toLocaleString()}`, '']}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="revenue" name="Ingresos" fill="#006c49" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cost" name="Costos" fill="#bbcabf" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Top products */}
        <Card>
          <CardHeader title="Top 5 Productos" subtitle="Por ingresos este mes" />
          <div className="space-y-4 mt-2">
            {topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-surface-container text-xs font-bold text-on-surface-variant flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-on-surface truncate">{p.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-surface-container rounded-full">
                      <div
                        className="h-1.5 bg-primary rounded-full"
                        style={{ width: `${(p.revenue / topProducts[0].revenue) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-on-surface-variant shrink-0">{p.units} u.</span>
                  </div>
                </div>
                <p className="text-sm font-bold text-on-surface shrink-0">{formatCurrency(p.revenue)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Export options */}
      <Card>
        <CardHeader title="Exportar Reportes" subtitle="Descarga informes en diferentes formatos" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Reporte de Ventas', icon: '📊', sub: 'PDF / Excel' },
            { label: 'Inventario', icon: '📦', sub: 'PDF / Excel' },
            { label: 'Movimientos', icon: '📋', sub: 'PDF / Excel' },
            { label: 'Usuarios', icon: '👤', sub: 'PDF / Excel' },
          ].map(r => (
            <button key={r.label} className="flex items-center gap-3 p-4 border border-outline-variant rounded-lg hover:border-primary hover:bg-[#f0fdf9] transition-all text-left">
              <span className="text-2xl">{r.icon}</span>
              <div>
                <p className="text-sm font-medium text-on-surface">{r.label}</p>
                <p className="text-xs text-on-surface-variant">{r.sub}</p>
              </div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  )
}
