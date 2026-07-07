import { useState, useCallback } from 'react'
import { Plus, Search, Edit2, ArrowUp, ArrowDown, RefreshCw, Archive, Package } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import Modal from '../components/ui/Modal'
import { useApi, useMutation } from '../hooks/useApi'
import productoService from '../services/productoService'
import categoriaService from '../services/categoriaService'
import proveedorService from '../services/proveedorService'
import { formatCurrency, getStockStatus } from '../utils/helpers'

const typeConfig = {
  entrada: { label: 'Entrada', variant: 'success' },
  venta: { label: 'Venta', variant: 'info' },
  ajuste: { label: 'Ajuste', variant: 'warning' },
  devolucion: { label: 'Devolución', variant: 'error' },
}

export default function ProductsPage() {
  const [tab, setTab] = useState('productos')
  const [search, setSearch] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [showBajaModal, setShowBajaModal] = useState(false)
  const [productoBaja, setProductoBaja] = useState(null)
  const [motivoBaja, setMotivoBaja] = useState('')
  const [form, setForm] = useState({})

  const params = { search, ...(categoriaFiltro && { categoria_id: categoriaFiltro }), ...(estadoFiltro && { estado: estadoFiltro }) }
  const { data: productosData, loading, refetch } = useApi(() => productoService.listar(params), [search, categoriaFiltro, estadoFiltro])
  const { data: categorias } = useApi(() => categoriaService.listar())
  const { data: proveedoresData } = useApi(() => proveedorService.listar())
  const proveedores = proveedoresData?.data || proveedoresData || []

  const { execute: ejecutarBaja, loading: bajaLoading } = useMutation((id, motivo) => productoService.darDeBaja(id, motivo))
  const { execute: ejecutarReactivar } = useMutation((id) => productoService.reactivar(id))
  const { execute: ejecutarGuardar, loading: guardandoLoading } = useMutation((payload) =>
    editProduct ? productoService.actualizar(editProduct.id, payload) : productoService.crear(payload)
  )

  const productos = productosData?.data || productosData || []

  const handleGuardar = async () => {
    const payload = { ...form, proveedor_id: form.proveedor_id || null }
    const { ok } = await ejecutarGuardar(payload)
    if (ok) { setShowModal(false); setForm({}); setEditProduct(null); refetch() }
  }

  const handleBaja = async () => {
    const { ok } = await ejecutarBaja(productoBaja.id, motivoBaja)
    if (ok) { setShowBajaModal(false); setProductoBaja(null); refetch() }
  }

  const handleReactivar = async (id) => {
    await ejecutarReactivar(id)
    refetch()
  }

  const productColumns = [
    { key: 'sku', label: 'SKU', render: (v, row) => (
      <div><p className="font-mono text-xs font-semibold text-on-surface-variant">{v}</p>
        <p className="text-xs text-outline mt-0.5">{row.barcode}</p></div>
    )},
    { key: 'nombre', label: 'Producto', render: (v, row) => (
      <div><p className="font-medium text-on-surface">{v}</p>
        <p className="text-xs text-on-surface-variant">{row.categoria?.nombre}</p></div>
    )},
    { key: 'proveedor', label: 'Proveedor / Lote', render: (_, row) => (
      <div><p className="text-sm text-on-surface">{row.proveedor?.nombre || '—'}</p>
        {row.lote && <p className="text-xs text-on-surface-variant font-mono">Lote: {row.lote}</p>}</div>
    )},
    { key: 'precio_venta', label: 'Precio / Costo', render: (v, row) => (
      <div><p className="font-semibold">{formatCurrency(v)}</p>
        <p className="text-xs text-on-surface-variant">{formatCurrency(row.precio_costo)}</p></div>
    )},
    { key: 'stock', label: 'Stock', render: (v, row) => {
      const s = getStockStatus(v, row.stock_minimo)
      return <div><p className="font-semibold">{v} <span className="text-xs font-normal text-on-surface-variant">/ mín {row.stock_minimo}</span></p>
        <Badge variant={s.variant} className="mt-0.5">{s.label}</Badge></div>
    }},
    { key: 'estado', label: 'Estado', render: (v) => (
      <Badge variant={v === 'activo' ? 'success' : 'error'}>{v === 'activo' ? 'Activo' : '🚫 Baja'}</Badge>
    )},
    { key: 'id', label: 'Acciones', render: (_, row) => (
      <div className="flex items-center gap-1">
        <button onClick={() => { setEditProduct(row); setForm({...row, categoria_id: row.categoria?.id, proveedor_id: row.proveedor?.id || ''}); setShowModal(true) }}
          className="btn-ghost p-1.5" title="Editar"><Edit2 size={15} /></button>
        {row.estado === 'activo' ? (
          <button onClick={() => { setProductoBaja(row); setShowBajaModal(true) }}
            className="btn-ghost p-1.5 hover:text-amber-600 hover:bg-amber-50" title="Dar de baja">
            <Archive size={15} /></button>
        ) : (
          <button onClick={() => handleReactivar(row.id)}
            className="btn-ghost p-1.5 hover:text-primary hover:bg-[#f0fdf9]" title="Reactivar">
            <RefreshCw size={15} /></button>
        )}
      </div>
    )},
  ]

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Productos', value: productos.length },
          { label: 'Activos', value: productos.filter(p => p.estado === 'activo').length },
          { label: 'Stock Bajo', value: productos.filter(p => p.stock > 0 && p.stock <= p.stock_minimo).length },
          { label: 'Agotados', value: productos.filter(p => p.stock === 0).length },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{s.label}</p>
            <p className="text-3xl font-bold text-on-surface mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-outline-variant px-5">
          {[['productos', Package, 'Catálogo de Productos'], ['inventario', RefreshCw, 'Movimientos de Inventario']].map(([id, Icon, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-4 text-sm font-semibold border-b-2 transition-colors ${tab === id ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-5 border-b border-outline-variant">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input type="text" placeholder="Buscar..." value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-4 h-9 text-sm border border-outline-variant rounded focus:outline-none focus:border-primary w-56" />
            </div>
            {tab === 'productos' && (
              <>
                <select value={categoriaFiltro} onChange={e => setCategoriaFiltro(e.target.value)}
                  className="h-9 px-3 text-sm border border-outline-variant rounded focus:outline-none focus:border-primary">
                  <option value="">Todas las categorías</option>
                  {(categorias || []).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
                <select value={estadoFiltro} onChange={e => setEstadoFiltro(e.target.value)}
                  className="h-9 px-3 text-sm border border-outline-variant rounded focus:outline-none focus:border-primary">
                  <option value="">Todos los estados</option>
                  <option value="activo">Activos</option>
                  <option value="baja">Dados de baja</option>
                </select>
              </>
            )}
          </div>
          {tab === 'productos' && (
            <button onClick={() => { setEditProduct(null); setForm({}); setShowModal(true) }} className="btn-primary">
              <Plus size={16} /> Nuevo Producto
            </button>
          )}
        </div>

        <div className="p-5">
          {tab === 'productos' ? (
            loading ? <p className="text-center py-8 text-on-surface-variant text-sm">Cargando productos...</p>
              : <DataTable columns={productColumns} data={productos} emptyMessage="No se encontraron productos" />
          ) : (
            <p className="text-center py-8 text-on-surface-variant text-sm">
              Los movimientos de inventario se registran automáticamente al vender, ajustar o dar de baja productos.
            </p>
          )}
        </div>
      </div>

      {/* Modal Producto */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)}
        title={editProduct ? 'Editar Producto' : 'Nuevo Producto'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Nombre del Producto</label>
            <input type="text" value={form.nombre || ''} onChange={e => setForm({...form, nombre: e.target.value})}
              placeholder="Ej: Leche Entera PIL 1L" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">SKU</label>
            <input type="text" value={form.sku || ''} onChange={e => setForm({...form, sku: e.target.value})} placeholder="LAC-001" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Código de Barras</label>
            <input type="text" value={form.barcode || ''} onChange={e => setForm({...form, barcode: e.target.value})} placeholder="7791234560001" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Categoría</label>
            <select value={form.categoria_id || ''} onChange={e => setForm({...form, categoria_id: e.target.value})} data-testid="product-form-categoria" className="input">
              <option value="">Seleccionar...</option>
              {(categorias || []).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Proveedor</label>
            <select value={form.proveedor_id || ''} onChange={e => setForm({...form, proveedor_id: e.target.value})} data-testid="product-form-proveedor" className="input">
              <option value="">Sin proveedor</option>
              {proveedores.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">N.° de Lote</label>
            <input type="text" value={form.lote || ''} onChange={e => setForm({...form, lote: e.target.value})}
              placeholder="Ej: LOTE-2026-014" data-testid="product-form-lote" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Precio Venta (Bs)</label>
            <input type="number" value={form.precio_venta || ''} onChange={e => setForm({...form, precio_venta: e.target.value})} placeholder="7.50" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Precio Costo (Bs)</label>
            <input type="number" value={form.precio_costo || ''} onChange={e => setForm({...form, precio_costo: e.target.value})} placeholder="5.20" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Stock Actual</label>
            <input type="number" value={form.stock || ''} onChange={e => setForm({...form, stock: e.target.value})} placeholder="100" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Stock Mínimo</label>
            <input type="number" value={form.stock_minimo || ''} onChange={e => setForm({...form, stock_minimo: e.target.value})} placeholder="20" className="input" />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant">
          <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
          <button className="btn-primary" onClick={handleGuardar} disabled={guardandoLoading}>
            {guardandoLoading ? 'Guardando...' : editProduct ? 'Guardar Cambios' : 'Crear Producto'}
          </button>
        </div>
      </Modal>

      {/* Modal Dar de Baja */}
      <Modal isOpen={showBajaModal} onClose={() => setShowBajaModal(false)} title="Dar de Baja Producto" size="sm">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <Archive size={20} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800">{productoBaja?.nombre}</p>
              <p className="text-sm text-amber-700 mt-1">El producto quedará inactivo. No podrá venderse en el POS.</p>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Motivo de baja</label>
            <select value={motivoBaja} onChange={e => setMotivoBaja(e.target.value)} className="input">
              <option value="">Seleccionar motivo...</option>
              <option value="Discontinuado por proveedor">Discontinuado por proveedor</option>
              <option value="Producto vencido">Producto vencido</option>
              <option value="Reemplazado por otro SKU">Reemplazado por otro SKU</option>
              <option value="Error de carga">Error de carga</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-6 pt-6 border-t border-outline-variant">
          <button className="btn-secondary flex-1" onClick={() => setShowBajaModal(false)}>Cancelar</button>
          <button disabled={!motivoBaja || bajaLoading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 h-10 rounded bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-50"
            onClick={handleBaja}>
            <Archive size={15} /> {bajaLoading ? 'Procesando...' : 'Confirmar Baja'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
