import { DollarSign, TrendingUp, AlertTriangle, ShoppingBag } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import StatCard from '../components/ui/StatCard'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import {
  dashboardKPIs, salesChartData, categoryData,
  recentTransactions
} from '../data/mockData'
import { formatCurrency } from '../utils/helpers'

const PIE_COLORS = ['#006c49', '#3755c3', '#10b981', '#f59e0b', '#a43a3a']

const txColumns = [
  { key: 'id', label: 'ID', render: v => <span className="font-mono text-xs text-on-surface-variant">{v}</span> },
  { key: 'customer', label: 'Cliente' },
  { key: 'items', label: 'Items', render: v => <span className="text-on-surface-variant">{v}</span> },
  {
    key: 'amount', label: 'Total',
    render: v => <span className="font-semibold">{formatCurrency(v)}</span>
  },
  { key: 'time', label: 'Hora', render: v => <span className="text-on-surface-variant text-xs">{v}</span> },
  {
    key: 'status', label: 'Estado',
    render: v => (
      <Badge variant={v === 'completado' ? 'success' : 'error'}>
        {v === 'completado' ? '✓ Completado' : '✕ Anulado'}
      </Badge>
    )
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Ventas Hoy"
          value={formatCurrency(dashboardKPIs.todaySales)}
          trend={dashboardKPIs.salesGrowth}
          trendLabel="vs ayer"
          icon={DollarSign}
          color="primary"
        />
        <StatCard
          title="Ventas del Mes"
          value={formatCurrency(dashboardKPIs.monthlySales)}
          subtitle="Mayo 2026"
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Alertas de Stock"
          value={dashboardKPIs.lowStockAlerts}
          subtitle="productos bajo mínimo"
          icon={AlertTriangle}
          color="amber"
        />
        <StatCard
          title="Transacciones"
          value={dashboardKPIs.transactionsToday}
          subtitle="hoy"
          icon={ShoppingBag}
          color="primary"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area chart */}
        <Card className="lg:col-span-2">
          <CardHeader title="Ventas de la Semana" subtitle="Últimos 7 días (Bs)" />
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={salesChartData} margin={{ top: 0, right: 0, bottom: 0, left: -10 }}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#006c49" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#006c49" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6eeff" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#3c4a42' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid #bbcabf', fontSize: 13 }}
                formatter={v => [`Bs ${v.toLocaleString()}`, 'Ventas']}
              />
              <Area type="monotone" dataKey="sales" stroke="#006c49" strokeWidth={2.5} fill="url(#salesGrad)" dot={{ fill: '#006c49', r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Pie chart */}
        <Card>
          <CardHeader title="Ventas por Categoría" subtitle="Este mes" />
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={v => [`${v}%`, 'Participación']} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent transactions */}
      <Card>
        <CardHeader
          title="Transacciones Recientes"
          subtitle="Últimas ventas del día"
          action={
            <button className="text-xs font-semibold text-primary hover:underline">Ver todas →</button>
          }
        />
        <DataTable columns={txColumns} data={recentTransactions} />
      </Card>
    </div>
  )
}
