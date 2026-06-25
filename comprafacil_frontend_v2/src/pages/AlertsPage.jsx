import { ShoppingCart, CheckCircle } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import { useApi, useMutation } from '../hooks/useApi'
import productoService from '../services/productoService'
import { formatCurrency } from '../utils/helpers'

const urgencyConfig = {
  critico: { label: 'Crítico', variant: 'error', bar: 'bg-error' },
  alto:    { label: 'Alto',    variant: 'warning', bar: 'bg-amber-500' },
  medio:   { label: 'Medio',  variant: 'info',    bar: 'bg-blue-400' },
}

function getUrgency(stock, min) {
  if (stock === 0) return 'critico'
  const r = stock / min
  if (r <= 0.3) return 'critico'
  if (r <= 0.6) return 'alto'
  return 'medio'
}

export default function AlertsPage() {
  const { data, loading, refetch } = useApi(() => productoService.alertas())
  const { execute: reactivar } = useMutation((id) => productoService.reactivar(id))

  const lista = (data || []).map(p => ({ ...p, urgency: getUrgency(p.stock, p.stock_minimo) }))
  const criticos = lista.filter(p => p.urgency === 'critico')
  const altos    = lista.filter(p => p.urgency === 'alto')
  const medios   = lista.filter(p => p.urgency === 'medio')

  const columns = [
    { key: 'urgency', label: 'Urgencia',
      render: v => <Badge variant={urgencyConfig[v].variant}>{urgencyConfig[v].label}</Badge> },
    { key: 'nombre', label: 'Producto',
      render: (v, row) => <div><p className="font-medium">{v}</p><p className="text-xs font-mono text-on-surface-variant">{row.sku}</p></div> },
    { key: 'categoria', label: 'Categoría', render: (_, r) => r.categoria?.nombre || '—' },
    { key: 'stock', label: 'Stock / Mínimo',
      render: (v, row) => (
        <div>
          <span className="font-bold text-error">{v}</span>
          <span className="text-on-surface-variant text-xs"> / {row.stock_minimo}</span>
          <div className="mt-1.5 h-1.5 bg-surface-container rounded-full w-24">
            <div className={`h-1.5 rounded-full ${urgencyConfig[row.urgency].bar}`}
              style={{ width: `${Math.min(row.stock_minimo > 0 ? (v / row.stock_minimo) * 100 : 0, 100)}%` }} />
          </div>
        </div>
      )},
    { key: 'precio_costo', label: 'Costo Unit.',
      render: v => <span className="font-semibold">{formatCurrency(v)}</span> },
    { key: 'id', label: 'Acción',
      render: (_, row) => (
        <div className="flex gap-2">
          <button className="btn-primary h-8 px-3 text-xs"><ShoppingCart size={13} /> Pedir</button>
          <button onClick={async () => { await reactivar(row.id); refetch() }}
            className="btn-secondary h-8 px-3 text-xs" title="Marcar atendido">
            <CheckCircle size={13} />
          </button>
        </div>
      )},
  ]

  if (loading) return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">{[1,2,3].map(i => <div key={i} className="card p-5 animate-pulse h-24" />)}</div>
      <div className="card p-8 text-center text-on-surface-variant text-sm">Cargando alertas...</div>
    </div>
  )

  return (
    <div className="space-y-6 max-w-[1440px]">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Críticos', value: criticos.length, color: 'text-error', border: 'border-error', sub: 'Requieren pedido inmediato' },
          { label: 'Alta Prioridad', value: altos.length, color: 'text-amber-600', border: 'border-amber-500', sub: 'Pedir en las próximas 24h' },
          { label: 'Media Prioridad', value: medios.length, color: 'text-blue-600', border: 'border-blue-400', sub: 'Planificar esta semana' },
        ].map(s => (
          <div key={s.label} className={`card p-5 border-l-4 ${s.border}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            <p className="text-xs text-on-surface-variant mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      {criticos.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-error-container rounded-lg border border-error/20">
          <span className="text-2xl shrink-0">⚠️</span>
          <div>
            <p className="font-semibold text-on-error-container">{criticos.length} producto{criticos.length > 1 ? 's' : ''} en nivel crítico</p>
            <p className="text-sm text-on-error-container/80 mt-0.5">Se requiere reposición inmediata para evitar desabastecimiento.</p>
          </div>
          <button className="btn-danger ml-auto shrink-0">Generar Pedidos</button>
        </div>
      )}

      {lista.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-4xl mb-3">✅</p>
          <p className="font-semibold text-on-surface">Todo el stock está en niveles normales</p>
          <p className="text-sm text-on-surface-variant mt-1">No hay productos bajo el stock mínimo.</p>
        </div>
      ) : (
        <Card padding={false}>
          <div className="p-5 border-b border-outline-variant">
            <h3 className="text-base font-semibold text-on-surface">Lista de Reposición</h3>
            <p className="text-sm text-on-surface-variant mt-0.5">{lista.length} producto{lista.length > 1 ? 's' : ''} que requieren reabastecimiento</p>
          </div>
          <div className="p-5"><DataTable columns={columns} data={lista} /></div>
        </Card>
      )}
    </div>
  )
}
