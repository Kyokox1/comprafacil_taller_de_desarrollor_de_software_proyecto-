import { useState, useRef } from 'react'
import {
  Plus, Minus, Trash2, CreditCard, Banknote, Store,
  ChevronLeft, Printer, QrCode, XCircle, Receipt, RotateCcw
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { posProducts } from '../data/mockData'
import { formatCurrency } from '../utils/helpers'

let txnCounter = 2042
const generateTXN = () => `TXN-${txnCounter++}`

function SaleReceipt({ sale, onClose, onPrint }) {
  const fecha = new Date().toLocaleString('es-BO', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
  const metodosLabel = { efectivo: 'Efectivo', qr: 'QR / Digital', tarjeta: 'Tarjeta' }
  const cuentaLabel = {
    efectivo: '1101 — Caja (Efectivo)',
    qr: '1102 — Banco (QR/Digital)',
    tarjeta: '1102 — Banco (Tarjeta)',
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-sm">
        <div className="bg-primary text-white rounded-t-2xl p-6 text-center">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <Store size={24} className="text-white" />
          </div>
          <h2 className="font-bold text-xl">CompraFacil</h2>
          <p className="text-white/70 text-xs mt-1">Supermercado · Potosí, Bolivia</p>
        </div>
        <div className="p-5 font-mono text-sm">
          <div className="flex justify-between mb-1">
            <span className="text-on-surface-variant text-xs">N° Transacción</span>
            <span className="font-bold text-primary">{sale.txnId}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span className="text-on-surface-variant text-xs">Fecha</span>
            <span className="text-xs">{fecha}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span className="text-on-surface-variant text-xs">Cajera</span>
            <span className="text-xs">María García</span>
          </div>
          <div className="flex justify-between mb-3">
            <span className="text-on-surface-variant text-xs">Método de pago</span>
            <span className="text-xs font-semibold">{metodosLabel[sale.metodoPago]}</span>
          </div>
          <div className="border-t border-dashed border-outline-variant pt-3 mb-3">
            {sale.items.map((item, i) => (
              <div key={i} className="flex justify-between mb-1.5">
                <div className="flex-1 min-w-0 pr-2">
                  <p className="text-xs truncate">{item.name}</p>
                  <p className="text-xs text-on-surface-variant">{item.qty} × {formatCurrency(item.price)}</p>
                </div>
                <span className="text-xs font-semibold shrink-0">{formatCurrency(item.price * item.qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-dashed border-outline-variant pt-3 space-y-1">
            <div className="flex justify-between text-xs text-on-surface-variant">
              <span>Subtotal (sin IVA)</span><span>{formatCurrency(sale.subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-on-surface-variant">
              <span>IVA (13%)</span><span>{formatCurrency(sale.tax)}</span>
            </div>
            {sale.change > 0 && (
              <div className="flex justify-between text-xs text-on-surface-variant">
                <span>Cambio entregado</span><span>{formatCurrency(sale.change)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-on-surface pt-1 border-t border-outline-variant">
              <span>TOTAL</span>
              <span className="text-primary">{formatCurrency(sale.total)}</span>
            </div>
          </div>
          <div className="mt-4 p-3 bg-surface-container-low rounded-lg border border-outline-variant">
            <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">Registro Contable</p>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-on-surface-variant">Débito →</span>
              <span className="font-medium">{cuentaLabel[sale.metodoPago]}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-on-surface-variant">Crédito ←</span>
              <span className="font-medium">4001 — Ingresos / 2201 — IVA</span>
            </div>
          </div>
          <p className="text-center text-xs text-on-surface-variant mt-4">¡Gracias por su compra!</p>
        </div>
        <div className="flex gap-2 p-4 border-t border-outline-variant">
          <button onClick={onPrint} className="btn-secondary flex-1 gap-2">
            <Printer size={15} /> Imprimir
          </button>
          <button onClick={onClose} className="btn-primary flex-1 gap-2">
            Nueva Venta
          </button>
        </div>
      </div>
    </div>
  )
}

function VoidSaleModal({ sale, onConfirm, onCancel }) {
  const [reason, setReason] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-modal w-full max-w-md">
        <div className="p-6 border-b border-outline-variant">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-error-container rounded-full flex items-center justify-center">
              <XCircle size={20} className="text-error" />
            </div>
            <div>
              <h3 className="font-semibold text-on-surface">Anular Venta</h3>
              <p className="text-xs text-on-surface-variant">{sale?.txnId} — {sale ? formatCurrency(sale.total) : ''}</p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-error-container rounded-lg">
            <p className="text-sm text-on-error-container">
              Esta acción registrará una <strong>devolución contable</strong> que revertirá los asientos del Libro Diario para esta transacción.
            </p>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">
              Motivo de anulación *
            </label>
            <select value={reason} onChange={e => setReason(e.target.value)} className="input">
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
          <button className="btn-danger flex-1" disabled={!reason} onClick={() => onConfirm(reason)}>
            <XCircle size={15} /> Confirmar Anulación
          </button>
        </div>
      </div>
    </div>
  )
}

function PaymentModal({ total, onConfirm, onCancel }) {
  const [method, setMethod] = useState(null)
  const [cash, setCash] = useState('')
  const cashNum = parseFloat(cash) || 0
  const change = method === 'efectivo' && cashNum >= total ? cashNum - total : 0

  const methods = [
    { id: 'efectivo', label: 'Efectivo', icon: Banknote, cuenta: 'Caja (1101)' },
    { id: 'qr', label: 'QR / Digital', icon: QrCode, cuenta: 'Banco (1102)' },
    { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard, cuenta: 'Banco (1102)' },
  ]

  const canConfirm = method && (method !== 'efectivo' || cashNum >= total)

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
              const active = method === m.id
              return (
                <button
                  key={m.id}
                  onClick={() => { setMethod(m.id); setCash('') }}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                    active
                      ? 'border-primary bg-[#f0fdf9]'
                      : 'border-outline-variant bg-white hover:bg-surface-container-low'
                  }`}
                >
                  <Icon size={24} className={active ? 'text-primary' : 'text-on-surface-variant'} />
                  <span className="text-xs font-semibold">{m.label}</span>
                  <span className="text-xs text-on-surface-variant">{m.cuenta}</span>
                </button>
              )
            })}
          </div>

          {method && (
            <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant text-xs">
              <p className="font-semibold text-on-surface mb-1">Registro contable automático:</p>
              <p className="text-on-surface-variant">
                <span className="font-medium text-primary">Débito → </span>
                {method === 'efectivo' ? '1101 — Caja (Efectivo)' : '1102 — Banco (QR/Digital)'}
              </p>
              <p className="text-on-surface-variant">
                <span className="font-medium text-primary">Crédito ← </span>
                4001 — Ingresos por Ventas + 2201 — IVA (13%)
              </p>
            </div>
          )}

          {method === 'efectivo' && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">
                Monto recibido (Bs)
              </label>
              <input
                type="number"
                value={cash}
                onChange={e => setCash(e.target.value)}
                placeholder="0.00"
                className="input text-xl font-bold"
                autoFocus
              />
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
              <div className="w-32 h-32 bg-white border-2 border-outline-variant rounded-lg flex items-center justify-center mb-2">
                <QrCode size={90} className="text-on-surface" />
              </div>
              <p className="text-xs text-on-surface-variant text-center">Escanea el código QR para pagar</p>
              <p className="text-xs font-mono text-primary mt-1 font-bold">{formatCurrency(total)}</p>
            </div>
          )}
        </div>
        <div className="flex gap-3 p-6 pt-0">
          <button className="btn-secondary flex-1" onClick={onCancel}>Cancelar</button>
          <button
            className="btn-primary flex-1"
            disabled={!canConfirm}
            onClick={() => onConfirm(method, change)}
          >
            <Receipt size={15} /> Confirmar y Generar Recibo
          </button>
        </div>
      </div>
    </div>
  )
}

export default function POSPage() {
  const [cart, setCart] = useState([])
  const [filter, setFilter] = useState('Todos')
  const [showPayment, setShowPayment] = useState(false)
  const [completedSale, setCompletedSale] = useState(null)
  const [showVoid, setShowVoid] = useState(false)
  const [lastSale, setLastSale] = useState(null)
  const [voidedTxns, setVoidedTxns] = useState([])
  const navigate = useNavigate()

  const categories = ['Todos', ...new Set(posProducts.map(p => p.category))]
  const filtered = filter === 'Todos' ? posProducts : posProducts.filter(p => p.category === filter)

  const addToCart = (product) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id)
      if (ex) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...product, qty: 1 }]
    })
  }

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0))
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const tax = subtotal * 0.13
  const total = subtotal + tax

  const handleConfirmPayment = (method, change) => {
    const sale = { txnId: generateTXN(), items: cart, subtotal, tax, total, metodoPago: method, change }
    setLastSale(sale)
    setCompletedSale(sale)
    setShowPayment(false)
    setCart([])
  }

  const handleVoidSale = (reason) => {
    if (lastSale) setVoidedTxns(prev => [...prev, { ...lastSale, voidReason: reason }])
    setLastSale(null)
    setShowVoid(false)
  }

  const isLastSaleVoided = lastSale && voidedTxns.find(v => v.txnId === lastSale.txnId)

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Izquierda: productos */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-outline-variant shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="btn-ghost p-1.5 rounded-full">
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
                <Store size={15} className="text-white" />
              </div>
              <span className="font-bold text-on-surface text-sm">CompraFacil POS</span>
            </div>
          </div>
          {/* Saldos efectivo vs banco */}
          <div className="flex items-center gap-4 px-4 py-2 bg-surface-container-low rounded-lg border border-outline-variant text-xs">
            <div className="flex items-center gap-1.5">
              <Banknote size={14} className="text-primary" />
              <span className="text-on-surface-variant">Caja (Efectivo):</span>
              <span className="font-bold text-on-surface">Bs 1,177.00</span>
            </div>
            <div className="w-px h-4 bg-outline-variant" />
            <div className="flex items-center gap-1.5">
              <QrCode size={14} className="text-secondary" />
              <span className="text-on-surface-variant">Banco (QR/Tarjeta):</span>
              <span className="font-bold text-on-surface">Bs 8,826.00</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 px-5 py-3 bg-white border-b border-outline-variant shrink-0 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 h-8 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                filter === cat ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map(product => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="bg-white border border-outline-variant rounded-lg p-4 text-left hover:border-primary hover:shadow-dropdown transition-all duration-150 active:scale-95 group"
              >
                <div className="text-3xl mb-3">{product.emoji}</div>
                <p className="text-sm font-medium text-on-surface leading-snug mb-1 group-hover:text-primary">{product.name}</p>
                <p className="text-xs text-on-surface-variant mb-2">{product.category}</p>
                <p className="text-base font-bold text-primary">{formatCurrency(product.price)}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Derecha: carrito */}
      <div className="flex flex-col w-80 xl:w-96 bg-white border-l border-outline-variant shrink-0">
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
          <h2 className="font-semibold text-on-surface">Carrito de Venta</h2>
          {cart.length > 0 && (
            <button onClick={() => setCart([])} className="text-xs text-error hover:underline flex items-center gap-1">
              <Trash2 size={12} /> Limpiar
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <span className="text-4xl mb-3">🛒</span>
              <p className="text-sm text-on-surface-variant">Selecciona productos para agregar al carrito</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex items-center gap-3 py-2.5 border-b border-outline-variant/50">
                <span className="text-xl">{item.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-on-surface truncate">{item.name}</p>
                  <p className="text-xs text-on-surface-variant">{formatCurrency(item.price)} c/u</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 rounded border border-outline-variant flex items-center justify-center hover:border-primary hover:text-primary transition-colors">
                    <Minus size={12} />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 rounded border border-outline-variant flex items-center justify-center hover:border-primary hover:text-primary transition-colors">
                    <Plus size={12} />
                  </button>
                </div>
                <p className="text-sm font-bold text-on-surface w-16 text-right shrink-0">
                  {formatCurrency(item.price * item.qty)}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="px-5 py-4 border-t border-outline-variant space-y-2">
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>IVA (13%)</span><span>{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-on-surface pt-2 border-t border-outline-variant">
            <span>TOTAL</span>
            <span className="text-primary">{formatCurrency(total)}</span>
          </div>
          <button
            onClick={() => setShowPayment(true)}
            disabled={cart.length === 0}
            className="btn-primary w-full h-14 text-base mt-2"
          >
            <Receipt size={18} /> Cobrar y Generar Recibo
          </button>
          {lastSale && !isLastSaleVoided && (
            <button
              onClick={() => setShowVoid(true)}
              className="w-full flex items-center justify-center gap-2 h-9 text-xs text-error border border-error/30 rounded hover:bg-red-50 transition-colors"
            >
              <RotateCcw size={14} /> Anular última venta ({lastSale.txnId})
            </button>
          )}
        </div>
      </div>

      {showPayment && (
        <PaymentModal total={total} onConfirm={handleConfirmPayment} onCancel={() => setShowPayment(false)} />
      )}
      {completedSale && (
        <SaleReceipt sale={completedSale} onClose={() => setCompletedSale(null)} onPrint={() => window.print()} />
      )}
      {showVoid && (
        <VoidSaleModal sale={lastSale} onConfirm={handleVoidSale} onCancel={() => setShowVoid(false)} />
      )}
    </div>
  )
}
