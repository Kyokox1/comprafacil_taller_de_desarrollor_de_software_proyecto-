import { useState } from 'react'
import { ArrowUp, ArrowDown, RefreshCw, Search, Plus } from 'lucide-react'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import { inventoryMovements, products } from '../data/mockData'
import { formatCurrency, getStockStatus } from '../utils/helpers'

const typeConfig = {
  entrada: { label: 'Entrada', variant: 'success', icon: ArrowUp },
  venta: { label: 'Venta', variant: 'info', icon: ArrowDown },
  ajuste: { label: 'Ajuste', variant: 'warning', icon: RefreshCw },
}

const moveColumns = [
  { key: 'id', label: 'ID', render: v => <span className="font-mono text-xs text-on-surface-variant">{v}</span> },
  { key: 'product', label: 'Producto', render: v => <span className="font-medium">{v}</span> },
  {
    key: 'type',
    label: 'Tipo',
    render: v => {
      const cfg = typeConfig[v]
      return <Badge variant={cfg.variant}>{cfg.label}</Badge>
    }
  },
  {
    key: 'qty', label: 'Cantidad',
    render: (v, row) => (
      <span className={`font-semibold ${v < 0 ? 'text-error' : 'text-primary'}`}>
        {v > 0 ? '+' : ''}{v}
      </span>
    )
  },
  {
    key: 'before', label: 'Antes → Después',
    render: (v, row) => <span className="text-on-surface-variant text-xs">{v} → <span className="font-semibold text-on-surface">{row.after}</span></span>
  },
  { key: 'user', label: 'Usuario', render: v => <span className="text-xs">{v}</span> },
  { key: 'date', label: 'Fecha', render: v => <span className="text-xs text-on-surface-variant">{v}</span> },
]

const stockColumns = [
  { key: 'name', label: 'Producto', render: (v, row) => (
    <div>
      <p className="font-medium">{v}</p>
      <p className="text-xs text-on-surface-variant font-mono">{row.sku}</p>
    </div>
  )},
  { key: 'category', label: 'Categoría' },
  { key: 'stock', label: 'Stock Actual', render: v => <span className="font-bold text-on-surface">{v}</span> },
  { key: 'minStock', label: 'Stock Mínimo', render: v => <span className="text-on-surface-variant">{v}</span> },
  {
    key: 'stock', label: 'Estado',
    render: (v, row) => {
      const s = getStockStatus(v, row.minStock)
      return <Badge variant={s.variant}>{s.label}</Badge>
    }
  },
]

const criticalProducts = products.filter(p => p.stock <= p.minStock)

export default function InventoryPage() {
  const [search, setSearch] = useState('')

  const filtered = inventoryMovements.filter(m =>
    m.product.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Productos', value: products.length },
          { label: 'Entradas Hoy', value: 3 },
          { label: 'Ventas Hoy', value: 347 },
          { label: 'Ajustes del Mes', value: 5 },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{s.label}</p>
            <p className="text-3xl font-bold text-on-surface mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Critical stock */}
      <Card>
        <CardHeader title="⚠ Alertas de Stock Crítico" subtitle={`${criticalProducts.length} productos bajo el mínimo`} />
        <DataTable columns={stockColumns} data={criticalProducts} emptyMessage="No hay alertas de stock" />
      </Card>

      {/* Movement log */}
      <Card padding={false}>
        <div className="flex items-center justify-between p-5 border-b border-outline-variant">
          <div>
            <h3 className="text-base font-semibold text-on-surface">Registro de Movimientos</h3>
            <p className="text-sm text-on-surface-variant mt-0.5">Historial de entradas, ventas y ajustes</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                data-testid="inventory-search"
                className="pl-9 pr-4 h-9 text-sm border border-outline-variant rounded focus:outline-none focus:border-primary w-56"
              />
            </div>
            <button className="btn-primary">
              <Plus size={16} /> Nuevo Movimiento
            </button>
          </div>
        </div>
        <div className="p-5">
          <DataTable columns={moveColumns} data={filtered} emptyMessage="No se encontraron movimientos" />
        </div>
      </Card>
    </div>
  )
}
