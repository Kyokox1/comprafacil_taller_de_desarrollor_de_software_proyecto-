import { useState } from 'react'
import { Plus, Search, Edit2, ArrowUp, ArrowDown, RefreshCw, Archive, Package } from 'lucide-react'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import Modal from '../components/ui/Modal'
import { products, categories, inventoryMovements } from '../data/mockData'
import { formatCurrency, getStockStatus } from '../utils/helpers'

const TABS = ['productos', 'inventario']

const typeConfig = {
  entrada: { label: 'Entrada', variant: 'success', icon: ArrowUp },
  venta: { label: 'Venta', variant: 'info', icon: ArrowDown },
  ajuste: { label: 'Ajuste', variant: 'warning', icon: RefreshCw },
}

export default function ProductsPage() {
  const [tab, setTab] = useState('productos')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todos')
  const [statusFilter, setStatusFilter] = useState('todos')
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [showBajaModal, setShowBajaModal] = useState(false)
  const [productoADarBaja, setProductoADarBaja] = useState(null)
  const [bajas, setBajas] = useState([])
  const [showMovModal, setShowMovModal] = useState(false)

  const isBaja = (id) => bajas.includes(id)

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'Todos' || p.category === category
    const matchStatus = statusFilter === 'todos' || (statusFilter === 'baja' ? isBaja(p.id) : !isBaja(p.id))
    return matchSearch && matchCat && matchStatus
  })

  const filteredMovements = inventoryMovements.filter(m =>
    m.product.toLowerCase().includes(search.toLowerCase())
  )

  const handleDarBaja = (product) => {
    setProductoADarBaja(product)
    setShowBajaModal(true)
  }

  const confirmBaja = () => {
    setBajas(prev => [...prev, productoADarBaja.id])
    setShowBajaModal(false)
    setProductoADarBaja(null)
  }

  const productColumns = [
    {
      key: 'sku', label: 'SKU / Código',
      render: (v, row) => (
        <div>
          <p className={`font-mono text-xs font-semibold ${isBaja(row.id) ? 'text-outline line-through' : 'text-on-surface-variant'}`}>{v}</p>
          <p className="text-xs text-outline mt-0.5">{row.barcode}</p>
        </div>
      )
    },
    {
      key: 'name', label: 'Producto',
      render: (v, row) => (
        <div>
          <p className={`font-medium ${isBaja(row.id) ? 'line-through text-outline' : 'text-on-surface'}`}>{v}</p>
          <p className="text-xs text-on-surface-variant">{row.category}</p>
        </div>
      )
    },
    {
      key: 'price', label: 'Precio / Costo',
      render: (v, row) => (
        <div>
          <p className="font-semibold text-on-surface">{formatCurrency(v)}</p>
          <p className="text-xs text-on-surface-variant">Costo: {formatCurrency(row.cost)}</p>
        </div>
      )
    },
    {
      key: 'stock', label: 'Stock',
      render: (v, row) => {
        const s = getStockStatus(v, row.minStock)
        return (
          <div>
            <p className="font-semibold">{v} <span className="text-xs font-normal text-on-surface-variant">/ mín {row.minStock}</span></p>
            <Badge variant={s.variant} className="mt-0.5">{s.label}</Badge>
          </div>
        )
      }
    },
    {
      key: 'id', label: 'Estado',
      render: (_, row) => (
        isBaja(row.id)
          ? <Badge variant="error">🚫 Baja</Badge>
          : <Badge variant="success">✓ Activo</Badge>
      )
    },
    {
      key: 'id', label: 'Acciones',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setEditProduct(row); setShowModal(true) }}
            className="btn-ghost p-1.5"
            title="Editar"
          >
            <Edit2 size={15} />
          </button>
          {!isBaja(row.id) ? (
            <button
              onClick={() => handleDarBaja(row)}
              className="btn-ghost p-1.5 hover:text-amber-600 hover:bg-amber-50 text-amber-600"
              title="Dar de baja"
            >
              <Archive size={15} />
            </button>
          ) : (
            <button
              onClick={() => setBajas(prev => prev.filter(id => id !== row.id))}
              className="btn-ghost p-1.5 hover:text-primary hover:bg-[#f0fdf9] text-on-surface-variant"
              title="Reactivar"
            >
              <RefreshCw size={15} />
            </button>
          )}
        </div>
      )
    },
  ]

  const moveColumns = [
    { key: 'id', label: 'ID', render: v => <span className="font-mono text-xs text-on-surface-variant">{v}</span> },
    { key: 'product', label: 'Producto', render: v => <span className="font-medium">{v}</span> },
    {
      key: 'type', label: 'Tipo',
      render: v => {
        const cfg = typeConfig[v]
        return <Badge variant={cfg.variant}>{cfg.label}</Badge>
      }
    },
    {
      key: 'qty', label: 'Cantidad',
      render: v => <span className={`font-semibold ${v < 0 ? 'text-error' : 'text-primary'}`}>{v > 0 ? '+' : ''}{v}</span>
    },
    {
      key: 'before', label: 'Antes → Después',
      render: (v, row) => <span className="text-on-surface-variant text-xs">{v} → <span className="font-semibold text-on-surface">{row.after}</span></span>
    },
    { key: 'user', label: 'Usuario', render: v => <span className="text-xs">{v}</span> },
    { key: 'date', label: 'Fecha', render: v => <span className="text-xs text-on-surface-variant">{v}</span> },
    { key: 'note', label: 'Nota', render: v => <span className="text-xs text-on-surface-variant">{v}</span> },
  ]

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Productos', value: products.length },
          { label: 'Activos', value: products.filter(p => !isBaja(p.id)).length },
          { label: 'Dados de Baja', value: bajas.length },
          { label: 'Stock Bajo', value: products.filter(p => p.stock > 0 && p.stock <= p.minStock).length },
          { label: 'Agotados', value: products.filter(p => p.stock === 0).length },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{s.label}</p>
            <p className="text-3xl font-bold text-on-surface mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <Card padding={false}>
        {/* Tabs */}
        <div className="flex border-b border-outline-variant px-5">
          <button
            onClick={() => setTab('productos')}
            className={`flex items-center gap-2 px-4 py-4 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'productos'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Package size={16} /> Catálogo de Productos
          </button>
          <button
            onClick={() => setTab('inventario')}
            className={`flex items-center gap-2 px-4 py-4 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'inventario'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <RefreshCw size={16} /> Movimientos de Inventario
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-5 border-b border-outline-variant">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                placeholder={tab === 'productos' ? 'Buscar por nombre o SKU...' : 'Buscar producto...'}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-4 h-9 text-sm border border-outline-variant rounded focus:outline-none focus:border-primary w-64"
              />
            </div>
            {tab === 'productos' && (
              <>
                <div className="flex gap-1 flex-wrap">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`px-3 h-8 rounded-full text-xs font-medium transition-colors ${
                        category === cat ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  {[['todos', 'Todos'], ['activo', 'Activos'], ['baja', 'Dados de baja']].map(([v, l]) => (
                    <button
                      key={v}
                      onClick={() => setStatusFilter(v)}
                      className={`px-3 h-8 rounded-full text-xs font-medium transition-colors border ${
                        statusFilter === v
                          ? v === 'baja' ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-primary text-white border-primary'
                          : 'border-outline-variant bg-white text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="flex gap-2">
            {tab === 'inventario' && (
              <button onClick={() => setShowMovModal(true)} className="btn-secondary">
                <Plus size={16} /> Nuevo Movimiento
              </button>
            )}
            {tab === 'productos' && (
              <button onClick={() => { setEditProduct(null); setShowModal(true) }} className="btn-primary">
                <Plus size={16} /> Nuevo Producto
              </button>
            )}
          </div>
        </div>

        <div className="p-5">
          {tab === 'productos' ? (
            <DataTable columns={productColumns} data={filteredProducts} emptyMessage="No se encontraron productos" />
          ) : (
            <DataTable columns={moveColumns} data={filteredMovements} emptyMessage="No se encontraron movimientos" />
          )}
        </div>
      </Card>

      {/* Modal: Editar/Crear Producto */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editProduct ? 'Editar Producto' : 'Nuevo Producto'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Nombre del Producto', key: 'name', placeholder: 'Ej: Leche Entera PIL 1L', span: 2 },
            { label: 'SKU', key: 'sku', placeholder: 'LAC-001' },
            { label: 'Código de Barras', key: 'barcode', placeholder: '7791234560001' },
            { label: 'Categoría', key: 'category', placeholder: 'Lácteos' },
            { label: 'Proveedor', key: 'supplier', placeholder: 'PIL Bolivia' },
            { label: 'Precio de Venta (Bs)', key: 'price', placeholder: '7.50', type: 'number' },
            { label: 'Precio de Costo (Bs)', key: 'cost', placeholder: '5.20', type: 'number' },
            { label: 'Stock Actual', key: 'stock', placeholder: '100', type: 'number' },
            { label: 'Stock Mínimo', key: 'minStock', placeholder: '20', type: 'number' },
          ].map(field => (
            <div key={field.key} className={field.span === 2 ? 'col-span-2' : ''}>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">{field.label}</label>
              <input type={field.type || 'text'} defaultValue={editProduct?.[field.key] || ''} placeholder={field.placeholder} className="input" />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant">
          <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
          <button className="btn-primary" onClick={() => setShowModal(false)}>
            {editProduct ? 'Guardar Cambios' : 'Crear Producto'}
          </button>
        </div>
      </Modal>

      {/* Modal: Dar de baja */}
      <Modal isOpen={showBajaModal} onClose={() => setShowBajaModal(false)} title="Dar de Baja Producto" size="sm">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <Archive size={20} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800">{productoADarBaja?.name}</p>
              <p className="text-sm text-amber-700 mt-1">
                El producto quedará <strong>inactivo</strong>. No podrá venderse en el POS pero permanecerá en el historial.
              </p>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Motivo de baja</label>
            <select className="input">
              <option>Discontinuado por proveedor</option>
              <option>Producto vencido</option>
              <option>Reemplazado por otro SKU</option>
              <option>Error de carga</option>
              <option>Otro</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-6 pt-6 border-t border-outline-variant">
          <button className="btn-secondary flex-1" onClick={() => setShowBajaModal(false)}>Cancelar</button>
          <button className="flex-1 inline-flex items-center justify-center gap-2 px-4 h-10 rounded bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors" onClick={confirmBaja}>
            <Archive size={15} /> Confirmar Baja
          </button>
        </div>
      </Modal>

      {/* Modal: Nuevo Movimiento */}
      <Modal isOpen={showMovModal} onClose={() => setShowMovModal(false)} title="Registrar Movimiento de Inventario">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Tipo de Movimiento</label>
            <select className="input">
              <option value="entrada">Entrada (recepción de mercadería)</option>
              <option value="ajuste">Ajuste (merma, pérdida, corrección)</option>
              <option value="devolucion">Devolución a proveedor</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Producto</label>
            <select className="input">
              {products.map(p => <option key={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Cantidad</label>
              <input type="number" placeholder="0" className="input" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Fecha</label>
              <input type="date" className="input" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Nota / Referencia</label>
            <input type="text" placeholder="Ej: Recepción proveedor PIL" className="input" />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant">
          <button className="btn-secondary" onClick={() => setShowMovModal(false)}>Cancelar</button>
          <button className="btn-primary" onClick={() => setShowMovModal(false)}>Registrar Movimiento</button>
        </div>
      </Modal>
    </div>
  )
}
