import { AlertTriangle, ShoppingCart, CheckCircle } from 'lucide-react'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import { replenishmentAlerts, products } from '../data/mockData'

const urgencyConfig = {
  critico: { label: 'Crítico', variant: 'error', bar: 'bg-error' },
  alto: { label: 'Alto', variant: 'warning', bar: 'bg-amber-500' },
  medio: { label: 'Medio', variant: 'info', bar: 'bg-blue-400' },
}

const columns = [
  {
    key: 'urgency',
    label: 'Urgencia',
    render: v => {
      const cfg = urgencyConfig[v]
      return <Badge variant={cfg.variant}>{cfg.label}</Badge>
    }
  },
  {
    key: 'name', label: 'Producto',
    render: (v, row) => (
      <div>
        <p className="font-medium">{v}</p>
        <p className="text-xs font-mono text-on-surface-variant">{row.sku}</p>
      </div>
    )
  },
  { key: 'category', label: 'Categoría' },
  {
    key: 'stock', label: 'Stock Actual / Mínimo',
    render: (v, row) => (
      <div>
        <span className="font-bold text-error">{v}</span>
        <span className="text-on-surface-variant text-xs"> / {row.minStock}</span>
        <div className="mt-1.5 h-1.5 bg-surface-container rounded-full w-24">
          <div
            className={`h-1.5 rounded-full ${urgencyConfig[row.urgency].bar}`}
            style={{ width: `${Math.min((v / row.minStock) * 100, 100)}%` }}
          />
        </div>
      </div>
    )
  },
  { key: 'reorderQty', label: 'Cant. Pedido', render: v => <span className="font-semibold">{v} unid.</span> },
  { key: 'supplier', label: 'Proveedor', render: v => <span className="text-sm text-on-surface-variant">{v}</span> },
  {
    key: 'id', label: 'Acción',
    render: (_, row) => (
      <div className="flex gap-2">
        <button className="btn-primary h-8 px-3 text-xs">
          <ShoppingCart size={13} /> Pedir
        </button>
        <button className="btn-secondary h-8 px-3 text-xs">
          <CheckCircle size={13} />
        </button>
      </div>
    )
  },
]

export default function AlertsPage() {
  const critical = replenishmentAlerts.filter(a => a.urgency === 'critico')
  const high = replenishmentAlerts.filter(a => a.urgency === 'alto')
  const medium = replenishmentAlerts.filter(a => a.urgency === 'medio')

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-5 border-l-4 border-error">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Críticos</p>
          <p className="text-3xl font-bold text-error mt-1">{critical.length}</p>
          <p className="text-xs text-on-surface-variant mt-1">Requieren pedido inmediato</p>
        </div>
        <div className="card p-5 border-l-4 border-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Alta Prioridad</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">{high.length}</p>
          <p className="text-xs text-on-surface-variant mt-1">Pedir en las próximas 24h</p>
        </div>
        <div className="card p-5 border-l-4 border-blue-400">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Media Prioridad</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">{medium.length}</p>
          <p className="text-xs text-on-surface-variant mt-1">Planificar esta semana</p>
        </div>
      </div>

      {/* Banner */}
      {critical.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-error-container rounded-lg border border-error/20">
          <AlertTriangle size={22} className="text-error shrink-0" />
          <div>
            <p className="font-semibold text-on-error-container">
              {critical.length} producto{critical.length > 1 ? 's' : ''} en nivel crítico
            </p>
            <p className="text-sm text-on-error-container/80 mt-0.5">
              Se requiere reposición inmediata para evitar desabastecimiento.
            </p>
          </div>
          <button className="btn-danger ml-auto shrink-0">Generar Pedidos</button>
        </div>
      )}

      {/* Full table */}
      <Card padding={false}>
        <div className="p-5 border-b border-outline-variant">
          <h3 className="text-base font-semibold text-on-surface">Lista de Reposición</h3>
          <p className="text-sm text-on-surface-variant mt-0.5">Productos que requieren reabastecimiento</p>
        </div>
        <div className="p-5">
          <DataTable columns={columns} data={replenishmentAlerts} />
        </div>
      </Card>
    </div>
  )
}
