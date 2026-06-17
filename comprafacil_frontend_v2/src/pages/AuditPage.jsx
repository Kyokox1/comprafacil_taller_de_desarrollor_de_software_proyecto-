import { useState } from 'react'
import { Search, Download, BookOpen, BookMarked, Scale, ScrollText } from 'lucide-react'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import { auditLogs, libroDiario, libroMayor, balanceGeneral } from '../data/mockData'
import { formatCurrency } from '../utils/helpers'

const levelConfig = {
  info: { label: 'Info', variant: 'info' },
  warning: { label: 'Alerta', variant: 'warning' },
  error: { label: 'Error', variant: 'error' },
}

const metodoPagoLabel = {
  efectivo: { label: 'Efectivo', icon: '💵', color: 'bg-emerald-100 text-emerald-800' },
  qr: { label: 'QR/Digital', icon: '📲', color: 'bg-blue-100 text-blue-800' },
  tarjeta: { label: 'Tarjeta', icon: '💳', color: 'bg-purple-100 text-purple-800' },
}

// ─── TAB: LIBRO DIARIO ────────────────────────────────────────────────────────
function LibroDiario() {
  const totalDebeMes = libroDiario.reduce((s, e) => s + e.debe.reduce((a, b) => a + b.monto, 0), 0)
  const totalHaberMes = libroDiario.reduce((s, e) => s + e.haber.reduce((a, b) => a + b.monto, 0), 0)

  return (
    <div className="space-y-4">
      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-5 border-t-4 border-primary">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Total Débitos</p>
          <p className="text-2xl font-bold text-primary mt-1">{formatCurrency(totalDebeMes)}</p>
        </div>
        <div className="card p-5 border-t-4 border-secondary">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Total Créditos</p>
          <p className="text-2xl font-bold text-secondary mt-1">{formatCurrency(totalHaberMes)}</p>
        </div>
        <div className={`card p-5 border-t-4 ${Math.abs(totalDebeMes - totalHaberMes) < 0.01 ? 'border-primary' : 'border-error'}`}>
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Balance</p>
          <p className={`text-2xl font-bold mt-1 ${Math.abs(totalDebeMes - totalHaberMes) < 0.01 ? 'text-primary' : 'text-error'}`}>
            {Math.abs(totalDebeMes - totalHaberMes) < 0.01 ? '✓ Cuadrado' : 'Descuadrado'}
          </p>
        </div>
      </div>

      {/* Asientos contables */}
      <div className="space-y-3">
        {libroDiario.map((entry) => {
          const totalDebe = entry.debe.reduce((s, r) => s + r.monto, 0)
          const totalHaber = entry.haber.reduce((s, r) => s + r.monto, 0)
          const mp = metodoPagoLabel[entry.metodoPago]
          return (
            <div key={entry.id} className={`card p-0 overflow-hidden ${entry.anulado ? 'opacity-70 border-error/40' : ''}`}>
              {/* Cabecera asiento */}
              <div className="flex items-center justify-between px-5 py-3 bg-surface-container-low border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-on-surface-variant">{entry.id}</span>
                  <span className="text-sm font-semibold text-on-surface">{entry.descripcion}</span>
                  {entry.anulado && <Badge variant="error">ANULADO</Badge>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${mp.color}`}>
                    {mp.icon} {mp.label}
                  </span>
                  <span className="text-xs text-on-surface-variant">{entry.fecha}</span>
                  <span className="font-mono text-xs bg-surface-container px-2 py-0.5 rounded text-primary font-bold">{entry.txnId}</span>
                </div>
              </div>
              {/* Columnas Debe / Haber */}
              <div className="grid grid-cols-2 divide-x divide-outline-variant">
                {/* Debe */}
                <div className="p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">DEBE (Débito)</p>
                  {entry.debe.map((r, i) => (
                    <div key={i} className="flex justify-between items-center py-1.5">
                      <span className="text-sm font-mono text-on-surface">{r.cuenta}</span>
                      <span className="text-sm font-bold text-primary">{formatCurrency(r.monto)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 mt-1 border-t border-outline-variant">
                    <span className="text-xs font-bold text-on-surface-variant uppercase">Total Debe</span>
                    <span className="text-sm font-bold text-primary">{formatCurrency(totalDebe)}</span>
                  </div>
                </div>
                {/* Haber */}
                <div className="p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">HABER (Crédito)</p>
                  {entry.haber.map((r, i) => (
                    <div key={i} className="flex justify-between items-center py-1.5">
                      <span className="text-sm font-mono text-on-surface pl-6">{r.cuenta}</span>
                      <span className="text-sm font-bold text-secondary">{formatCurrency(r.monto)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 mt-1 border-t border-outline-variant">
                    <span className="text-xs font-bold text-on-surface-variant uppercase">Total Haber</span>
                    <span className="text-sm font-bold text-secondary">{formatCurrency(totalHaber)}</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── TAB: LIBRO MAYOR ────────────────────────────────────────────────────────
function LibroMayor() {
  return (
    <div className="space-y-4">
      {libroMayor.map((cuenta) => {
        const totalDebe = cuenta.movimientos.reduce((s, m) => s + m.debe, 0)
        const totalHaber = cuenta.movimientos.reduce((s, m) => s + m.haber, 0)
        const saldoFinal = cuenta.saldoInicial + totalDebe - totalHaber
        const tipoColor = { Activo: 'border-primary', Ingreso: 'border-secondary', Pasivo: 'border-tertiary' }

        return (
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
                <p className="font-semibold">{formatCurrency(cuenta.saldoInicial)}</p>
              </div>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-container-low/50 border-b border-outline-variant">
                  <th className="text-left py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Fecha</th>
                  <th className="text-left py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Referencia</th>
                  <th className="text-left py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Detalle</th>
                  <th className="text-right py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-primary">Debe</th>
                  <th className="text-right py-2.5 px-4 text-xs font-semibold uppercase tracking-wider text-secondary">Haber</th>
                </tr>
              </thead>
              <tbody>
                {cuenta.movimientos.map((mov, i) => (
                  <tr key={i} className="border-b border-outline-variant/50 hover:bg-[#f0fdf9] transition-colors">
                    <td className="py-2.5 px-4 text-xs text-on-surface-variant">{mov.fecha}</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-primary font-semibold">{mov.ref}</td>
                    <td className="py-2.5 px-4 text-xs">{mov.detalle}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-primary">
                      {mov.debe > 0 ? formatCurrency(mov.debe) : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-secondary">
                      {mov.haber > 0 ? formatCurrency(mov.haber) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-surface-container border-t-2 border-outline-variant">
                  <td colSpan={3} className="py-2.5 px-4 text-xs font-bold uppercase text-on-surface-variant">Totales del período</td>
                  <td className="py-2.5 px-4 text-right font-bold text-primary">{formatCurrency(totalDebe)}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-secondary">{formatCurrency(totalHaber)}</td>
                </tr>
                <tr className="bg-surface-container-high">
                  <td colSpan={3} className="py-2.5 px-4 text-sm font-bold text-on-surface">Saldo Final</td>
                  <td colSpan={2} className="py-2.5 px-4 text-right text-base font-bold text-primary">
                    {formatCurrency(saldoFinal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )
      })}
    </div>
  )
}

// ─── TAB: BALANCE GENERAL ────────────────────────────────────────────────────
function Balance() {
  const { activos, pasivos, patrimonio, fecha } = balanceGeneral
  const totalActivos = activos.reduce((s, a) => s + a.monto, 0)
  const totalPasivos = pasivos.reduce((s, p) => s + p.monto, 0)
  const totalPatrimonio = patrimonio.reduce((s, p) => s + p.monto, 0)
  const totalPasivoPatrimonio = totalPasivos + totalPatrimonio
  const cuadrado = Math.abs(totalActivos - totalPasivoPatrimonio) < 0.01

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
      {/* Estado de balance */}
      <div className={`flex items-center gap-4 p-4 rounded-lg border ${cuadrado ? 'bg-[#d1fae5] border-primary/30' : 'bg-error-container border-error/30'}`}>
        <Scale size={24} className={cuadrado ? 'text-primary' : 'text-error'} />
        <div>
          <p className={`font-bold ${cuadrado ? 'text-primary' : 'text-error'}`}>
            {cuadrado ? '✓ Balance cuadrado — Activos = Pasivos + Patrimonio' : '✗ Balance descuadrado — revisar asientos'}
          </p>
          <p className="text-sm text-on-surface-variant mt-0.5">Al {fecha} · {cuadrado ? 'Los registros contables están correctos' : 'Hay diferencia en los registros'}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs text-on-surface-variant">Diferencia</p>
          <p className={`font-bold text-lg ${cuadrado ? 'text-primary' : 'text-error'}`}>
            {formatCurrency(Math.abs(totalActivos - totalPasivoPatrimonio))}
          </p>
        </div>
      </div>

      {/* Columnas del balance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ACTIVOS */}
        <Card>
          <Section title="Activos" items={activos} total={totalActivos} colorClass="bg-[#d1fae5] text-primary" />
        </Card>

        {/* PASIVOS + PATRIMONIO */}
        <div className="space-y-6">
          <Card>
            <Section title="Pasivos" items={pasivos} total={totalPasivos} colorClass="bg-error-container text-on-error-container" />
          </Card>
          <Card>
            <Section title="Patrimonio" items={patrimonio} total={totalPatrimonio} colorClass="bg-blue-100 text-blue-800" />
            <div className="flex justify-between py-3 px-3 mt-3 rounded-lg bg-on-surface text-on-primary font-bold text-sm">
              <span>TOTAL PASIVO + PATRIMONIO</span>
              <span>{formatCurrency(totalPasivoPatrimonio)}</span>
            </div>
          </Card>
        </div>
      </div>

      {/* Distribución efectivo vs banco */}
      <Card>
        <CardHeader title="Distribución de Efectivo y Banco" subtitle="Desglose de los activos líquidos por canal de pago" />
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="p-5 rounded-lg bg-[#f0fdf9] border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">💵</span>
              <span className="font-semibold text-on-surface">Caja — Efectivo</span>
            </div>
            <p className="font-mono text-xs text-on-surface-variant mb-1">Cuenta 1101</p>
            <p className="text-3xl font-bold text-primary">{formatCurrency(activos.find(a => a.codigo === '1101')?.monto || 0)}</p>
            <p className="text-xs text-on-surface-variant mt-1">Dinero físico en caja</p>
          </div>
          <div className="p-5 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">📲</span>
              <span className="font-semibold text-on-surface">Banco — QR / Digital</span>
            </div>
            <p className="font-mono text-xs text-on-surface-variant mb-1">Cuenta 1102</p>
            <p className="text-3xl font-bold text-secondary">{formatCurrency(activos.find(a => a.codigo === '1102')?.monto || 0)}</p>
            <p className="text-xs text-on-surface-variant mt-1">Pagos QR y tarjeta</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ─── TAB: LOGS DE AUDITORÍA ───────────────────────────────────────────────────
function LogsAudit() {
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('todos')
  const filtered = auditLogs.filter(log => {
    const matchSearch = log.user.toLowerCase().includes(search.toLowerCase())
      || log.action.toLowerCase().includes(search.toLowerCase())
      || log.detail.toLowerCase().includes(search.toLowerCase())
    const matchLevel = levelFilter === 'todos' || log.level === levelFilter
    return matchSearch && matchLevel
  })
  const columns = [
    { key: 'id', label: 'ID', render: v => <span className="font-mono text-xs text-on-surface-variant">{v}</span> },
    { key: 'level', label: 'Nivel', render: v => <Badge variant={levelConfig[v].variant}>{levelConfig[v].label}</Badge> },
    { key: 'user', label: 'Usuario', render: v => <span className="font-medium">{v}</span> },
    { key: 'action', label: 'Acción', render: v => <code className="text-xs bg-surface-container px-1.5 py-0.5 rounded font-mono">{v}</code> },
    { key: 'module', label: 'Módulo', render: v => <Badge variant="info">{v}</Badge> },
    { key: 'detail', label: 'Detalle', render: v => <span className="text-sm text-on-surface-variant max-w-xs block truncate">{v}</span> },
    { key: 'ip', label: 'IP', render: v => <span className="font-mono text-xs text-on-surface-variant">{v}</span> },
    { key: 'timestamp', label: 'Fecha / Hora', render: v => <span className="text-xs text-on-surface-variant">{v}</span> },
  ]
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text" placeholder="Buscar eventos..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 h-9 text-sm border border-outline-variant rounded focus:outline-none focus:border-primary w-56"
          />
        </div>
        <div className="flex gap-1">
          {['todos', 'info', 'warning', 'error'].map(l => (
            <button key={l} onClick={() => setLevelFilter(l)}
              className={`px-3 h-8 rounded-full text-xs font-medium capitalize transition-colors ${
                levelFilter === l ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {l === 'todos' ? 'Todos' : l}
            </button>
          ))}
        </div>
        <button className="btn-secondary h-9 ml-auto">
          <Download size={14} /> Exportar
        </button>
      </div>
      <DataTable columns={columns} data={filtered} emptyMessage="No se encontraron eventos" />
    </div>
  )
}

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
const TABS = [
  { id: 'logs', label: 'Logs de Sistema', icon: ScrollText },
  { id: 'diario', label: 'Libro Diario', icon: BookOpen },
  { id: 'mayor', label: 'Libro Mayor', icon: BookMarked },
  { id: 'balance', label: 'Balance General', icon: Scale },
]

export default function AuditPage() {
  const [tab, setTab] = useState('logs')

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPIs rápidos */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Eventos Hoy', value: auditLogs.length, sub: 'Últimas 24h' },
          { label: 'Ventas Registradas', value: libroDiario.filter(e => !e.anulado).length, sub: 'En libro diario' },
          { label: 'Anulaciones', value: libroDiario.filter(e => e.anulado).length, sub: 'Con reverso contable' },
          { label: 'Cuentas Activas', value: libroMayor.length, sub: 'En libro mayor' },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{s.label}</p>
            <p className="text-3xl font-bold text-on-surface mt-1">{s.value}</p>
            <p className="text-xs text-on-surface-variant mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      <Card padding={false}>
        {/* Tabs */}
        <div className="flex border-b border-outline-variant px-5 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                tab === id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {tab === 'logs' && <LogsAudit />}
          {tab === 'diario' && <LibroDiario />}
          {tab === 'mayor' && <LibroMayor />}
          {tab === 'balance' && <Balance />}
        </div>
      </Card>
    </div>
  )
}
