import { useState } from 'react'
import { Plus, Minus, Trash2, Banknote, Store, ChevronLeft, Printer, QrCode, XCircle, Receipt, RotateCcw, CreditCard, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApi, useMutation } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { usePermissions } from '../hooks/usePermissions'
import productoService from '../services/productoService'
import ventaService from '../services/ventaService'
import { formatCurrency } from '../utils/helpers'

// ─── Componente Recibo ────────────────────────────────────────────────────────
function SaleReceipt({ sale, onClose }) {
  const fecha = new Date().toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const metodosLabel = { efectivo: 'Efectivo', qr: 'QR / Digital', tarjeta: 'Tarjeta' }
  const cuentaLabel = { efectivo: '1101 — Caja (Efectivo)', qr: '1102 — Banco (QR/Digital)', tarjeta: '1102 — Banco (Tarjeta)' }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-sm">
        <div className="bg-primary text-white rounded-t-2xl p-6 text-center">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3"><Store size={24} className="text-white" /></div>
          <h2 className="font-bold text-xl">CompraFacil</h2>
          <p className="text-white/70 text-xs mt-1">Supermercado · Potosí, Bolivia</p>
        </div>
        <div className="p-5 font-mono text-sm">
          <div className="flex justify-between mb-1"><span className="text-on-surface-variant text-xs">N° Transacción</span><span className="font-bold text-primary">{sale.txn_codigo}</span></div>
          <div className="flex justify-between mb-1"><span className="text-on-surface-variant text-xs">Fecha</span><span className="text-xs">{fecha}</span></div>
          <div className="flex justify-between mb-3"><span className="text-on-surface-variant text-xs">Método de pago</span><span className="text-xs font-semibold">{metodosLabel[sale.metodo_pago]}</span></div>
          <div className="border-t border-dashed border-outline-variant pt-3 mb-3">
            {(sale.detalles || []).map((d, i) => (
              <div key={i} className="flex justify-between mb-1.5">
                <div className="flex-1 pr-2"><p className="text-xs truncate">{d.producto?.nombre}</p><p className="text-xs text-on-surface-variant">{d.cantidad} × {formatCurrency(d.precio_unitario)}</p></div>
                <span className="text-xs font-semibold">{formatCurrency(d.subtotal_detalle)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-dashed border-outline-variant pt-3 space-y-1">
            <div className="flex justify-between text-xs text-on-surface-variant"><span>Subtotal (sin IVA)</span><span>{formatCurrency(sale.subtotal)}</span></div>
            <div className="flex justify-between text-xs text-on-surface-variant"><span>IVA (13%)</span><span>{formatCurrency(sale.iva)}</span></div>
            {sale.cambio > 0 && <div className="flex justify-between text-xs text-on-surface-variant"><span>Cambio entregado</span><span>{formatCurrency(sale.cambio)}</span></div>}
            <div className="flex justify-between text-base font-bold text-on-surface pt-1 border-t border-outline-variant"><span>TOTAL</span><span className="text-primary">{formatCurrency(sale.total)}</span></div>
          </div>
          <div className="mt-4 p-3 bg-surface-container-low rounded-lg border border-outline-variant">
            <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">Registro Contable</p>
            <p className="text-xs text-on-surface-variant">Débito → <span className="font-medium">{cuentaLabel[sale.metodo_pago]}</span></p>
            <p className="text-xs text-on-surface-variant">Crédito ← <span className="font-medium">4001 — Ingresos / 2201 — IVA</span></p>
          </div>
          <p className="text-center text-xs text-on-surface-variant mt-4">¡Gracias por su compra!</p>
        </div>
        <div className="flex gap-2 p-4 border-t border-outline-variant">
          <button onClick={() => window.print()} className="btn-secondary flex-1 gap-2"><Printer size={15} /> Imprimir</button>
          <button onClick={onClose} className="btn-primary flex-1 gap-2">Nueva Venta</button>
        </div>
      </div>
    </div>
  )
}

// ─── Modal Anular ─────────────────────────────────────────────────────────────
function VoidModal({ sale, onConfirm, onCancel, loading }) {
  const [reason, setReason] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-modal w-full max-w-md">
        <div className="p-6 border-b border-outline-variant">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-error-container rounded-full flex items-center justify-center"><XCircle size={20} className="text-error" /></div>
            <div><h3 className="font-semibold text-on-surface">Anular Venta</h3><p className="text-xs text-on-surface-variant">{sale?.txn_codigo} — {sale ? formatCurrency(sale.total) : ''}</p></div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-error-container rounded-lg"><p className="text-sm text-on-error-container">Esta acción revertirá el stock y generará un <strong>asiento contable de reverso</strong> en el Libro Diario.</p></div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Motivo de anulación *</label>
            <select value={reason} onChange={e => setReason(e.target.value)} data-testid="void-reason-select" className="input">
              <option value="">Seleccionar motivo...</option>
              <option value="devolucion_producto">Devolución de producto</option>
              <option value="error_cobro">Error en cobro</option>
              <option value="producto_defectuoso">Producto defectuoso</option>
              <option value="cambio_producto">Cambio de producto</option>
              <option value="otro">Otro</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button className="btn-secondary flex-1" onClick={onCancel}>Cancelar</button>
          <button className="btn-danger flex-1" disabled={!reason || loading} data-testid="void-confirm-btn" onClick={() => onConfirm(reason)}>
            {loading ? 'Anulando...' : <><XCircle size={15} /> Confirmar Anulación</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Modal Pago ───────────────────────────────────────────────────────────────
function PaymentModal({ total, onConfirm, onCancel, loading }) {
  const [method, setMethod] = useState(null)
  const [cash, setCash] = useState('')
  const cashNum = parseFloat(cash) || 0
  const change = method === 'efectivo' && cashNum >= total ? cashNum - total : 0
  const canConfirm = method && (method !== 'efectivo' || cashNum >= total)

  const methods = [
    { id: 'efectivo', label: 'Efectivo', icon: Banknote, cuenta: 'Caja (1101)' },
    { id: 'qr', label: 'QR / Digital', icon: QrCode, cuenta: 'Banco (1102)' },
    { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard, cuenta: 'Banco (1102)' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-modal w-full max-w-md">
        <div className="p-6 border-b border-outline-variant">
          <h3 className="font-semibold text-on-surface text-lg">Método de Pago</h3>
          <p className="text-3xl font-bold text-primary mt-1">{formatCurrency(total)}</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {methods.map(m => {
              const Icon = m.icon
              return (
                <button key={m.id} onClick={() => { setMethod(m.id); setCash('') }}
                  data-testid={`payment-method-${m.id}`}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${method === m.id ? 'border-primary bg-[#f0fdf9]' : 'border-outline-variant bg-white hover:bg-surface-container-low'}`}>
                  <Icon size={24} className={method === m.id ? 'text-primary' : 'text-on-surface-variant'} />
                  <span className="text-xs font-semibold">{m.label}</span>
                  <span className="text-xs text-on-surface-variant">{m.cuenta}</span>
                </button>
              )
            })}
          </div>
          {method && (
            <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant text-xs">
              <p className="font-semibold text-on-surface mb-1">Registro contable automático:</p>
              <p className="text-on-surface-variant"><span className="font-medium text-primary">Débito → </span>{method === 'efectivo' ? '1101 — Caja (Efectivo)' : '1102 — Banco (QR/Digital)'}</p>
              <p className="text-on-surface-variant"><span className="font-medium text-primary">Crédito ← </span>4001 — Ingresos por Ventas + 2201 — IVA (13%)</p>
            </div>
          )}
          {method === 'efectivo' && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Monto recibido (Bs)</label>
              <input type="number" value={cash} onChange={e => setCash(e.target.value)} placeholder="0.00" data-testid="payment-cash-input" className="input text-xl font-bold" autoFocus />
              {change > 0 && (
                <div className="flex justify-between items-center mt-2 p-3 bg-[#d1fae5] rounded-lg">
                  <span className="text-sm font-semibold text-primary">Cambio a devolver</span>
                  <span className="text-xl font-bold text-primary">{formatCurrency(change)}</span>
                </div>
              )}
            </div>
          )}
          {method === 'qr' && (
            <div className="flex flex-col items-center p-4 bg-surface-container-low rounded-lg border border-outline-variant">
              <div className="w-32 h-32 bg-white border-2 border-outline-variant rounded-lg flex items-center justify-center mb-2"><QrCode size={90} className="text-on-surface" /></div>
              <p className="text-xs text-on-surface-variant text-center">Escanea el código QR para pagar</p>
              <p className="text-xs font-mono text-primary mt-1 font-bold">{formatCurrency(total)}</p>
            </div>
          )}
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button className="btn-secondary flex-1" onClick={onCancel}>Cancelar</button>
          <button className="btn-primary flex-1" disabled={!canConfirm || loading} data-testid="payment-confirm-btn" onClick={() => onConfirm(method, cashNum)}>
            {loading ? 'Procesando...' : <><Receipt size={15} /> Confirmar y Generar Recibo</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── POS Principal ────────────────────────────────────────────────────────────
export default function POSPage() {
  const [cart, setCart] = useState([])
  const [filter, setFilter] = useState('Todos')
  const [showPayment, setShowPayment] = useState(false)
  const [completedSale, setCompletedSale] = useState(null)
  const [showVoid, setShowVoid] = useState(false)
  const [lastSale, setLastSale] = useState(null)
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { rolLabel, puedeVer } = usePermissions()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const { data: productosData } = useApi(() => productoService.listar({ estado: 'activo' }))
  const productos = productosData?.data || productosData || []

  const { execute: crearVenta, loading: creandoVenta } = useMutation((payload) => ventaService.crear(payload))
  const { execute: anularVenta, loading: anulandoVenta } = useMutation((id, motivo) => ventaService.anular(id, motivo))

  const emojiPorCategoria = { 'Lácteos': '🥛', 'Panadería': '🍞', 'Bebidas': '💧', 'Carnes': '🍗', 'Verduras': '🍅', 'Limpieza': '🧴', 'Granos': '🌾', 'Aceites': '🫙' }

  const categorias = ['Todos', ...new Set(productos.map(p => p.categoria?.nombre).filter(Boolean))]
  const filtered = filter === 'Todos' ? productos : productos.filter(p => p.categoria?.nombre === filter)

  const addToCart = (producto) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === producto.id)
      if (ex) return prev.map(i => i.id === producto.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...producto, qty: 1 }]
    })
  }

  const updateQty = (id, delta) => setCart(prev => prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0))

  const subtotal = cart.reduce((s, i) => s + i.precio_venta * i.qty, 0)
  const tax = subtotal * 0.13
  const total = subtotal + tax

  const handleConfirmPayment = async (method, montoRecibido) => {
    const payload = {
      metodo_pago: method,
      monto_recibido: method === 'efectivo' ? montoRecibido : null,
      items: cart.map(i => ({ producto_id: i.id, cantidad: i.qty })),
    }
    const { ok, data } = await crearVenta(payload)
    if (ok) {
      setLastSale(data.venta)
      setCompletedSale(data.venta)
      setShowPayment(false)
      setCart([])
    }
  }

  const handleVoidSale = async (reason) => {
    const { ok } = await anularVenta(lastSale.id, reason)
    if (ok) { setLastSale(null); setShowVoid(false) }
  }

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Izquierda: Productos */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-outline-variant shrink-0">
          <div className="flex items-center gap-3">
            {puedeVer('dashboard') && (
              <button onClick={() => navigate('/dashboard')} className="btn-ghost p-1.5 rounded-full" title="Volver al Dashboard"><ChevronLeft size={18} /></button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-primary flex items-center justify-center"><Store size={15} className="text-white" /></div>
              <span className="font-bold text-on-surface text-sm">CompraFacil POS</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Saldos */}
            <div className="flex items-center gap-4 px-4 py-2 bg-surface-container-low rounded-lg border border-outline-variant text-xs">
              <div className="flex items-center gap-1.5"><Banknote size={14} className="text-primary" /><span className="text-on-surface-variant">Caja:</span><span className="font-bold text-on-surface">Bs 1,177.00</span></div>
              <div className="w-px h-4 bg-outline-variant" />
              <div className="flex items-center gap-1.5"><QrCode size={14} className="text-secondary" /><span className="text-on-surface-variant">Banco:</span><span className="font-bold text-on-surface">Bs 8,826.00</span></div>
            </div>
            {/* Usuario y cerrar sesión */}
            <div className="flex items-center gap-2 pl-2 border-l border-outline-variant">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-on-surface leading-none">{user?.nombre}</p>
                <p className="text-xs text-on-surface-variant mt-0.5">{rolLabel}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary text-xs font-bold shrink-0">
                {user?.nombre?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || '?'}
              </div>
              <button onClick={handleLogout} title="Cerrar Sesión"
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50 hover:text-error text-on-surface-variant transition-colors">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2 px-5 py-3 bg-white border-b border-outline-variant shrink-0 overflow-x-auto">
          {categorias.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)}
              className={`px-3 h-8 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filter === cat ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map(producto => (
              <button key={producto.id} onClick={() => addToCart(producto)}
                data-testid="pos-product-card" data-producto-nombre={producto.nombre}
                className="bg-white border border-outline-variant rounded-lg p-4 text-left hover:border-primary hover:shadow-dropdown transition-all duration-150 active:scale-95 group">
                <div className="text-3xl mb-3">{emojiPorCategoria[producto.categoria?.nombre] || '📦'}</div>
                <p className="text-sm font-medium text-on-surface leading-snug mb-1 group-hover:text-primary">{producto.nombre}</p>
                <p className="text-xs text-on-surface-variant mb-2">{producto.categoria?.nombre}</p>
                <p className="text-base font-bold text-primary">{formatCurrency(producto.precio_venta)}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Derecha: Carrito */}
      <div className="flex flex-col w-80 xl:w-96 bg-white border-l border-outline-variant shrink-0">
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
          <h2 className="font-semibold text-on-surface">Carrito de Venta</h2>
          {cart.length > 0 && <button onClick={() => setCart([])} className="text-xs text-error hover:underline flex items-center gap-1"><Trash2 size={12} /> Limpiar</button>}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <span className="text-4xl mb-3">🛒</span>
              <p className="text-sm text-on-surface-variant">Selecciona productos para agregar al carrito</p>
            </div>
          ) : cart.map(item => (
            <div key={item.id} className="flex items-center gap-3 py-2.5 border-b border-outline-variant/50">
              <span className="text-xl">{emojiPorCategoria[item.categoria?.nombre] || '📦'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-on-surface truncate">{item.nombre}</p>
                <p className="text-xs text-on-surface-variant">{formatCurrency(item.precio_venta)} c/u</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 rounded border border-outline-variant flex items-center justify-center hover:border-primary hover:text-primary transition-colors"><Minus size={12} /></button>
                <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 rounded border border-outline-variant flex items-center justify-center hover:border-primary hover:text-primary transition-colors"><Plus size={12} /></button>
              </div>
              <p className="text-sm font-bold text-on-surface w-16 text-right shrink-0">{formatCurrency(item.precio_venta * item.qty)}</p>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-outline-variant space-y-2">
          <div className="flex justify-between text-sm text-on-surface-variant"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex justify-between text-sm text-on-surface-variant"><span>IVA (13%)</span><span>{formatCurrency(tax)}</span></div>
          <div className="flex justify-between text-lg font-bold text-on-surface pt-2 border-t border-outline-variant"><span>TOTAL</span><span className="text-primary">{formatCurrency(total)}</span></div>
          <button onClick={() => setShowPayment(true)} disabled={cart.length === 0} data-testid="pos-checkout-btn" className="btn-primary w-full h-14 text-base mt-2">
            <Receipt size={18} /> Cobrar y Generar Recibo
          </button>
          {lastSale && lastSale.estado === 'completado' && (
            <button onClick={() => setShowVoid(true)} data-testid="pos-void-last-sale-btn"
              className="w-full flex items-center justify-center gap-2 h-9 text-xs text-error border border-error/30 rounded hover:bg-red-50 transition-colors">
              <RotateCcw size={14} /> Anular última venta ({lastSale.txn_codigo})
            </button>
          )}
        </div>
      </div>

      {showPayment && <PaymentModal total={total} onConfirm={handleConfirmPayment} onCancel={() => setShowPayment(false)} loading={creandoVenta} />}
      {completedSale && <SaleReceipt sale={completedSale} onClose={() => setCompletedSale(null)} />}
      {showVoid && <VoidModal sale={lastSale} onConfirm={handleVoidSale} onCancel={() => setShowVoid(false)} loading={anulandoVenta} />}
    </div>
  )
}
