import { useState } from 'react'
import { Search, Download, BookOpen, BookMarked, Scale, ScrollText, FileDown, Ban } from 'lucide-react'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import { useApi } from '../hooks/useApi'
import auditoriaService from '../services/auditoriaService'
import contabilidadService from '../services/contabilidadService'
import { generarPdfLibroDiario, generarPdfLibroMayor, generarPdfBalanceGeneral, generarPdfAnulados } from '../services/pdfService'
import { formatCurrency } from '../utils/helpers'

// ─── TAB: LOGS DE SISTEMA ─────────────────────────────────────────────────────
function LogsAudit() {
  const [search, setSearch] = useState('')
  const [nivel, setNivel] = useState('')

  const { data, loading } = useApi(
    () => auditoriaService.listar({ search, ...(nivel && { nivel }) }),
    [search, nivel]
  )

  const logs = data?.data || data || []

  const nivelConfig = {
    info:    { label: 'Info',   variant: 'info' },
    warning: { label: 'Alerta', variant: 'warning' },
    error:   { label: 'Error',  variant: 'error' },
  }

  const columns = [
    { key: 'id', label: 'ID', render: v => <span className="font-mono text-xs text-on-surface-variant">{v.slice(0,8)}...</span> },
    { key: 'nivel', label: 'Nivel', render: v => {
      const cfg = nivelConfig[v] || { label: v, variant: 'info' }
      return <Badge variant={cfg.variant}>{cfg.label}</Badge>
    }},
    { key: 'usuario', label: 'Usuario', render: (_, row) => <span className="font-medium">{row.usuario?.nombre || '—'}</span> },
    { key: 'accion', label: 'Acción', render: v => <code className="text-xs bg-surface-container px-1.5 py-0.5 rounded font-mono">{v}</code> },
    { key: 'modulo', label: 'Módulo', render: v => <Badge variant="info">{v}</Badge> },
    { key: 'detalle', label: 'Detalle', render: v => <span className="text-sm text-on-surface-variant max-w-xs block truncate">{v}</span> },
    { key: 'ip_address', label: 'IP', render: v => <span className="font-mono text-xs text-on-surface-variant">{v}</span> },
    { key: 'timestamp', label: 'Fecha / Hora', render: v => <span className="text-xs text-on-surface-variant">{new Date(v).toLocaleString('es-BO')}</span> },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
          <input type="text" placeholder="Buscar eventos..." value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="audit-search"
            className="pl-9 pr-4 h-9 text-sm border border-outline-variant rounded focus:outline-none focus:border-primary w-56" />
        </div>
        <div className="flex gap-1">
          {[['', 'Todos'], ['info', 'Info'], ['warning', 'Alerta'], ['error', 'Error']].map(([v, l]) => (
            <button key={v} onClick={() => setNivel(v)}
              className={`px-3 h-8 rounded-full text-xs font-medium capitalize transition-colors ${nivel === v ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'}`}>
              {l}
            </button>
          ))}
        </div>
        <button className="btn-secondary h-9 ml-auto"><Download size={14} /> Exportar</button>
      </div>
      {loading
        ? <p className="text-center py-8 text-on-surface-variant text-sm">Cargando logs...</p>
        : <DataTable columns={columns} data={logs} emptyMessage="No se encontraron eventos" />
      }
    </div>
  )
}

// ─── TAB: LIBRO DIARIO ────────────────────────────────────────────────────────
function LibroDiario() {
  const { data, loading } = useApi(() => contabilidadService.libroDiario())

  if (loading) return <p className="text-center py-8 text-on-surface-variant text-sm">Cargando libro diario...</p>

  const asientos = data?.asientos || []
  const metodoPagoLabel = { efectivo: { label: 'Efectivo', icon: '💵', color: 'bg-emerald-100 text-emerald-800' }, qr: { label: 'QR/Digital', icon: '📲', color: 'bg-blue-100 text-blue-800' }, tarjeta: { label: 'Tarjeta', icon: '💳', color: 'bg-purple-100 text-purple-800' } }

  return (
    <div className="space-y-4">
      {/* Botón PDF */}
      <div className="flex justify-end">
        <button onClick={() => generarPdfLibroDiario(data)}
          className="btn-secondary gap-2 text-sm">
          <FileDown size={16} /> Exportar PDF
        </button>
      </div>
      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Débitos', value: formatCurrency(data?.total_debe || 0), color: 'border-primary text-primary' },
          { label: 'Total Créditos', value: formatCurrency(data?.total_haber || 0), color: 'border-secondary text-secondary' },
          { label: 'Balance', value: Math.abs((data?.total_debe || 0) - (data?.total_haber || 0)) < 0.01 ? '✓ Cuadrado' : 'Descuadrado', color: 'border-primary text-primary' },
        ].map(s => (
          <div key={s.label} className={`card p-5 border-t-4 ${s.color.split(' ')[0]}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color.split(' ')[1]}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {asientos.length === 0
        ? <div className="card p-12 text-center"><p className="text-4xl mb-3">📒</p><p className="text-on-surface-variant">No hay asientos registrados aún.</p></div>
        : asientos.map(a => {
          const mp = metodoPagoLabel[a.metodo_pago] || { label: a.metodo_pago, icon: '💰', color: 'bg-surface-container text-on-surface' }
          return (
            <div key={a.id} className={`card p-0 overflow-hidden ${a.anulado ? 'opacity-70 border-error/40' : ''}`}>
              <div className="flex items-center justify-between px-5 py-3 bg-surface-container-low border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-on-surface-variant">{a.id.slice(0,8)}...</span>
                  <span className="text-sm font-semibold text-on-surface">{a.descripcion}</span>
                  {a.anulado && <Badge variant="error">ANULADO</Badge>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${mp.color}`}>{mp.icon} {mp.label}</span>
                  <span className="text-xs text-on-surface-variant">{a.fecha}</span>
                  {a.venta?.txn_codigo && <span className="font-mono text-xs bg-surface-container px-2 py-0.5 rounded text-primary font-bold">{a.venta.txn_codigo}</span>}
                </div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-outline-variant">
                {[['DEBE (Débito)', a.cuenta_debe, a.monto_debe, 'text-primary'], ['HABER (Crédito)', a.cuenta_haber, a.monto_haber, 'text-secondary']].map(([titulo, cuenta, monto, color]) => (
                  <div key={titulo} className="p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">{titulo}</p>
                    <div className="flex justify-between items-center py-1.5">
                      <span className="text-sm font-mono text-on-surface">{cuenta}</span>
                      <span className={`text-sm font-bold ${color}`}>{formatCurrency(monto)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })
      }
    </div>
  )
}

// ─── TAB: LIBRO MAYOR ────────────────────────────────────────────────────────
function LibroMayor() {
  const { data, loading } = useApi(() => contabilidadService.libroMayor())

  if (loading) return <p className="text-center py-8 text-on-surface-variant text-sm">Cargando libro mayor...</p>
  if (!data || data.length === 0) return <div className="card p-12 text-center"><p className="text-4xl mb-3">📊</p><p className="text-on-surface-variant">No hay movimientos registrados aún.</p></div>

  const tipoColor = { Activo: 'border-primary', Ingreso: 'border-secondary', Pasivo: 'border-tertiary', Otro: 'border-outline' }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => generarPdfLibroMayor(data)}
          className="btn-secondary gap-2 text-sm">
          <FileDown size={16} /> Exportar PDF
        </button>
      </div>
      {data.map(cuenta => (
        <div key={cuenta.cuenta} className={`card p-0 overflow-hidden border-l-4 ${tipoColor[cuenta.tipo] || 'border-outline'}`}>
          <div className="flex items-center justify-between px-5 py-3 bg-surface-container-low border-b border-outline-variant">
            <div>
              <p className="font-mono font-bold text-on-surface">{cuenta.cuenta}</p>
              <Badge variant={cuenta.tipo === 'Activo' ? 'success' : cuenta.tipo === 'Pasivo' ? 'error' : 'info'} className="mt-1">
                {cuenta.tipo}
              </Badge>
            </div>
            <div className="text-right">
              <p className="text-xs text-on-surface-variant">Saldo inicial</p>
              <p className="font-semibold">{formatCurrency(cuenta.saldo_inicial)}</p>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-container-low/50 border-b border-outline-variant">
                {['Fecha', 'Referencia', 'Detalle', 'Debe', 'Haber'].map(h => (
                  <th key={h} className={`py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant ${h === 'Debe' || h === 'Haber' ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cuenta.movimientos.map((mov, i) => (
                <tr key={i} className="border-b border-outline-variant/50 hover:bg-[#f0fdf9] transition-colors">
                  <td className="py-2.5 px-4 text-xs text-on-surface-variant">{mov.fecha}</td>
                  <td className="py-2.5 px-4 font-mono text-xs text-primary font-semibold">{mov.ref}</td>
                  <td className="py-2.5 px-4 text-xs">{mov.detalle}</td>
                  <td className="py-2.5 px-4 text-right font-semibold text-primary">{mov.debe > 0 ? formatCurrency(mov.debe) : '—'}</td>
                  <td className="py-2.5 px-4 text-right font-semibold text-secondary">{mov.haber > 0 ? formatCurrency(mov.haber) : '—'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-surface-container border-t-2 border-outline-variant">
                <td colSpan={3} className="py-2.5 px-4 text-xs font-bold uppercase text-on-surface-variant">Totales del período</td>
                <td className="py-2.5 px-4 text-right font-bold text-primary">{formatCurrency(cuenta.total_debe)}</td>
                <td className="py-2.5 px-4 text-right font-bold text-secondary">{formatCurrency(cuenta.total_haber)}</td>
              </tr>
              <tr className="bg-surface-container-high">
                <td colSpan={3} className="py-2.5 px-4 text-sm font-bold text-on-surface">Saldo Final</td>
                <td colSpan={2} className="py-2.5 px-4 text-right text-base font-bold text-primary">{formatCurrency(cuenta.saldo_final)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ))}
    </div>
  )
}

// ─── TAB: BALANCE GENERAL ────────────────────────────────────────────────────
function Balance() {
  const { data, loading } = useApi(() => contabilidadService.balanceGeneral())

  if (loading) return <p className="text-center py-8 text-on-surface-variant text-sm">Calculando balance...</p>
  if (!data) return null

  const Section = ({ title, items, total, colorClass }) => (
    <div>
      <h4 className="text-sm font-bold uppercase tracking-wider text-on-surface-variant mb-3">{title}</h4>
      <div className="space-y-1">
        {items.map(item => (
          <div key={item.codigo} className="flex items-center justify-between py-2 px-3 rounded hover:bg-surface-container transition-colors">
            <div>
              <span className="font-mono text-xs text-on-surface-variant mr-2">{item.codigo}</span>
              <span className="text-sm text-on-surface">{item.nombre}</span>
            </div>
            <span className="font-semibold text-sm">{formatCurrency(item.monto)}</span>
          </div>
        ))}
        <div className={`flex justify-between py-2.5 px-3 rounded-lg mt-2 font-bold ${colorClass}`}>
          <span>TOTAL {title.toUpperCase()}</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className={`flex items-center gap-4 p-4 rounded-lg border ${data.cuadrado ? 'bg-[#d1fae5] border-primary/30' : 'bg-error-container border-error/30'}`}>
        <Scale size={24} className={data.cuadrado ? 'text-primary' : 'text-error'} />
        <div>
          <p className={`font-bold ${data.cuadrado ? 'text-primary' : 'text-error'}`}>
            {data.cuadrado ? '✓ Balance cuadrado — Activos = Pasivos + Patrimonio' : '✗ Balance descuadrado — revisar asientos'}
          </p>
          <p className="text-sm text-on-surface-variant mt-0.5">Al {data.fecha}</p>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={() => generarPdfBalanceGeneral(data)}
          className="btn-secondary gap-2 text-sm">
          <FileDown size={16} /> Exportar PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><Section title="Activos" items={data.activos} total={data.total_activos} colorClass="bg-[#d1fae5] text-primary" /></Card>
        <div className="space-y-6">
          <Card><Section title="Pasivos" items={data.pasivos} total={data.total_pasivos} colorClass="bg-error-container text-on-error-container" /></Card>
          <Card>
            <Section title="Patrimonio" items={data.patrimonio} total={data.total_patrimonio} colorClass="bg-blue-100 text-blue-800" />
            <div className="flex justify-between py-3 px-3 mt-3 rounded-lg bg-on-surface text-on-primary font-bold text-sm">
              <span>TOTAL PASIVO + PATRIMONIO</span>
              <span>{formatCurrency(data.total_pasivo_patrimonio)}</span>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="Distribución Efectivo vs Banco" subtitle="Desglose de activos líquidos por canal de pago" />
        <div className="grid grid-cols-2 gap-4 mt-2">
          {[
            { codigo: '1101', icon: '💵', label: 'Caja — Efectivo', sub: 'Dinero físico en caja', color: 'bg-[#f0fdf9] border-primary/20 text-primary' },
            { codigo: '1102', icon: '📲', label: 'Banco — QR / Digital', sub: 'Pagos QR y tarjeta', color: 'bg-blue-50 border-blue-200 text-secondary' },
          ].map(c => {
            const activo = data.activos.find(a => a.codigo === c.codigo)
            return (
              <div key={c.codigo} className={`p-5 rounded-lg border ${c.color.split(' ').slice(0,2).join(' ')}`}>
                <div className="flex items-center gap-2 mb-2"><span className="text-2xl">{c.icon}</span><span className="font-semibold text-on-surface">{c.label}</span></div>
                <p className="font-mono text-xs text-on-surface-variant mb-1">Cuenta {c.codigo}</p>
                <p className={`text-3xl font-bold ${c.color.split(' ')[2]}`}>{formatCurrency(activo?.monto || 0)}</p>
                <p className="text-xs text-on-surface-variant mt-1">{c.sub}</p>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

// ─── TAB: ANULADOS (ventas anuladas, separadas del Libro Diario) ────────────
function Anulados() {
  const { data, loading } = useApi(() => contabilidadService.anulados())

  if (loading) return <p className="text-center py-8 text-on-surface-variant text-sm">Cargando ventas anuladas...</p>

  const ventas = data?.ventas || []

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => generarPdfAnulados(data)}
          className="btn-secondary gap-2 text-sm">
          <FileDown size={16} /> Exportar PDF
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5 border-t-4 border-error">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Ventas Anuladas</p>
          <p className="text-2xl font-bold mt-1 text-error">{data?.cantidad ?? 0}</p>
        </div>
        <div className="card p-5 border-t-4 border-error">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Monto Total Anulado</p>
          <p className="text-2xl font-bold mt-1 text-error">{formatCurrency(data?.total_anulado || 0)}</p>
        </div>
      </div>

      {ventas.length === 0
        ? <div className="card p-12 text-center"><p className="text-4xl mb-3">🚫</p><p className="text-on-surface-variant">No hay ventas anuladas registradas.</p></div>
        : ventas.map(v => (
          <div key={v.id} className="card p-0 overflow-hidden border-error/30">
            <div className="flex items-center justify-between px-5 py-3 bg-surface-container-low border-b border-outline-variant">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs bg-error-container text-on-error-container px-2 py-0.5 rounded font-bold">{v.txn_codigo}</span>
                <Badge variant="error">ANULADA</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-on-surface-variant">Anulada: {v.anulado_at ? new Date(v.anulado_at).toLocaleString('es-BO') : '—'}</span>
              </div>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-sm"><span className="font-semibold">Motivo:</span> {v.motivo_anulacion}</p>
              <p className="text-sm"><span className="font-semibold">Usuario:</span> {v.usuario?.nombre || '—'}</p>
              <p className="text-sm"><span className="font-semibold">Total de la venta:</span> {formatCurrency(v.total)}</p>
              <div className="pt-2 border-t border-outline-variant mt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1">Productos</p>
                {(v.detalles || []).map(d => (
                  <p key={d.id} className="text-xs text-on-surface-variant">
                    {d.cantidad} × {d.producto?.nombre || 'Producto'} — {formatCurrency(d.subtotal_detalle)}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))
      }
    </div>
  )
}

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
const TABS = [
  { id: 'logs',     label: 'Logs de Sistema', icon: ScrollText },
  { id: 'diario',   label: 'Libro Diario',    icon: BookOpen },
  { id: 'mayor',    label: 'Libro Mayor',     icon: BookMarked },
  { id: 'balance',  label: 'Balance General', icon: Scale },
  { id: 'anulados', label: 'Anulados',        icon: Ban },
]

export default function AuditPage() {
  const [tab, setTab] = useState('logs')
  const { data: resumen } = useApi(() => auditoriaService.resumen())

  return (
    <div className="space-y-6 max-w-[1440px]">
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Eventos Hoy', value: resumen?.total_eventos ?? '—', sub: 'Últimas 24h' },
          { label: 'Alertas', value: resumen?.alertas ?? '—', sub: 'Cambios sensibles' },
          { label: 'Errores', value: resumen?.errores ?? '—', sub: 'Requieren revisión' },
          { label: 'Módulo', value: 'Contabilidad', sub: 'Libro Diario activo' },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{s.label}</p>
            <p className="text-3xl font-bold text-on-surface mt-1">{s.value}</p>
            <p className="text-xs text-on-surface-variant mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      <Card padding={false}>
        <div className="flex border-b border-outline-variant px-5 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${tab === id ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {tab === 'logs'     && <LogsAudit />}
          {tab === 'diario'   && <LibroDiario />}
          {tab === 'mayor'    && <LibroMayor />}
          {tab === 'balance'  && <Balance />}
          {tab === 'anulados' && <Anulados />}
        </div>
      </Card>
    </div>
  )
}
