import { useState } from 'react'
import { Plus, Edit2, UserX, RefreshCw, Shield } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import Modal from '../components/ui/Modal'
import { useApi, useMutation } from '../hooks/useApi'
import usuarioService from '../services/usuarioService'
import { useAuth } from '../hooks/useAuth'

const roleConfig = {
  admin:       { label: 'Administrador', variant: 'purple' },
  supervisor:  { label: 'Supervisor',    variant: 'info' },
  cajero:      { label: 'Cajero',        variant: 'success' },
  inventario:  { label: 'Inventario',   variant: 'warning' },
}

const ROLES = ['admin', 'supervisor', 'cajero', 'inventario']

export default function UsersPage() {
  const { user: yo } = useAuth()
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [form, setForm] = useState({})

  const { data, loading, refetch } = useApi(() => usuarioService.listar())
  const { execute: guardar, loading: guardando } = useMutation((payload) =>
    editUser ? usuarioService.actualizar(editUser.id, payload) : usuarioService.crear(payload)
  )
  const { execute: desactivar } = useMutation((id) => usuarioService.desactivar(id))
  const { execute: reactivar }  = useMutation((id) => usuarioService.reactivar(id))

  const usuarios = data || []

  const handleGuardar = async () => {
    const { ok } = await guardar(form)
    if (ok) { setShowModal(false); setForm({}); setEditUser(null); refetch() }
  }

  const handleDesactivar = async (id) => {
    await desactivar(id)
    refetch()
  }

  const handleReactivar = async (id) => {
    await reactivar(id)
    refetch()
  }

  const columns = [
    {
      key: 'nombre', label: 'Usuario',
      render: (v, row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary text-xs font-bold shrink-0">
            {v.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-on-surface">{v}</p>
            <p className="text-xs text-on-surface-variant">{row.email}</p>
          </div>
        </div>
      )
    },
    { key: 'rol', label: 'Rol',
      render: v => {
        const cfg = roleConfig[v] || { label: v, variant: 'info' }
        return <Badge variant={cfg.variant}>{cfg.label}</Badge>
      }
    },
    { key: 'sucursal', label: 'Sucursal', render: v => v || '—' },
    { key: 'activo', label: 'Estado',
      render: v => <Badge variant={v ? 'success' : 'error'}>{v ? 'Activo' : 'Inactivo'}</Badge>
    },
    { key: 'last_login', label: 'Último Acceso',
      render: v => v
        ? <span className="text-xs text-on-surface-variant">{new Date(v).toLocaleString('es-BO')}</span>
        : <span className="text-xs text-on-surface-variant">Nunca</span>
    },
    { key: 'id', label: 'Acciones',
      render: (_, row) => (
        <div className="flex gap-1">
          <button onClick={() => { setEditUser(row); setForm({ nombre: row.nombre, email: row.email, rol: row.rol, sucursal: row.sucursal }); setShowModal(true) }}
            className="btn-ghost p-1.5" title="Editar"><Edit2 size={14} /></button>
          {row.activo ? (
            <button onClick={() => handleDesactivar(row.id)} disabled={row.id === yo?.id}
              className="btn-ghost p-1.5 hover:text-error hover:bg-red-50 disabled:opacity-30" title="Desactivar">
              <UserX size={14} /></button>
          ) : (
            <button onClick={() => handleReactivar(row.id)}
              className="btn-ghost p-1.5 hover:text-primary hover:bg-[#f0fdf9]" title="Reactivar">
              <RefreshCw size={14} /></button>
          )}
        </div>
      )
    },
  ]

  // Matriz de permisos
  const permisos = [
    { modulo: 'Dashboard',       acceso: [true, true, true, true] },
    { modulo: 'Punto de Venta',  acceso: [true, true, true, false] },
    { modulo: 'Productos',       acceso: [true, true, false, true] },
    { modulo: 'Reportes',        acceso: [true, true, false, false] },
    { modulo: 'Usuarios',        acceso: [true, false, false, false] },
    { modulo: 'Auditoría',       acceso: [true, false, false, false] },
  ]

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Total</p>
          <p className="text-3xl font-bold text-on-surface mt-1">{usuarios.length}</p>
        </div>
        {ROLES.map(r => (
          <div key={r} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant capitalize">{roleConfig[r].label}s</p>
            <p className="text-3xl font-bold text-on-surface mt-1">{usuarios.filter(u => u.rol === r).length}</p>
          </div>
        ))}
      </div>

      {/* Tabla usuarios */}
      <Card padding={false}>
        <div className="flex items-center justify-between p-5 border-b border-outline-variant">
          <div>
            <h3 className="text-base font-semibold text-on-surface">Directorio de Personal</h3>
            <p className="text-sm text-on-surface-variant mt-0.5">{usuarios.length} usuarios registrados</p>
          </div>
          <button onClick={() => { setEditUser(null); setForm({}); setShowModal(true) }} data-testid="users-new-btn" className="btn-primary">
            <Plus size={16} /> Nuevo Usuario
          </button>
        </div>
        <div className="p-5">
          {loading
            ? <p className="text-center py-8 text-on-surface-variant text-sm">Cargando usuarios...</p>
            : <DataTable columns={columns} data={usuarios} />
          }
        </div>
      </Card>

      {/* Matriz de permisos */}
      <Card>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-on-surface">Matriz de Permisos</h3>
          <p className="text-sm text-on-surface-variant mt-0.5">Acceso por rol al sistema</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-outline-variant">
                <th className="table-header pb-3 text-left pr-6">Módulo</th>
                {ROLES.map(r => (
                  <th key={r} className="table-header pb-3 text-center px-4">{roleConfig[r].label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {permisos.map(row => (
                <tr key={row.modulo} className="table-row">
                  <td className="py-3 pr-6 font-medium text-on-surface">{row.modulo}</td>
                  {row.acceso.map((has, i) => (
                    <td key={i} className="py-3 px-4 text-center">
                      {has
                        ? <span className="text-primary font-bold">✓</span>
                        : <span className="text-outline-variant">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal nuevo/editar usuario */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editUser ? 'Editar Usuario' : 'Nuevo Usuario'}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Nombre Completo</label>
            <input type="text" value={form.nombre || ''} onChange={e => setForm({...form, nombre: e.target.value})}
              placeholder="Ej: Juan Mamani" data-testid="user-form-nombre" className="input" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Correo Electrónico</label>
            <input type="email" value={form.email || ''} onChange={e => setForm({...form, email: e.target.value})}
              placeholder="usuario@comprafacil.bo" data-testid="user-form-email" className="input" />
          </div>
          {!editUser && (
            <>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Contraseña</label>
                <input type="password" value={form.password || ''} onChange={e => setForm({...form, password: e.target.value})}
                  placeholder="••••••••" data-testid="user-form-password" className="input" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Confirmar Contraseña</label>
                <input type="password" value={form.password_confirmation || ''} onChange={e => setForm({...form, password_confirmation: e.target.value})}
                  placeholder="••••••••" data-testid="user-form-password-confirm" className="input" />
              </div>
            </>
          )}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Rol</label>
            <select value={form.rol || ''} onChange={e => setForm({...form, rol: e.target.value})} data-testid="user-form-rol" className="input">
              <option value="">Seleccionar rol...</option>
              {ROLES.map(r => <option key={r} value={r}>{roleConfig[r].label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Sucursal</label>
            <select value={form.sucursal || ''} onChange={e => setForm({...form, sucursal: e.target.value})} className="input">
              <option value="">Seleccionar...</option>
              <option value="Central">Central</option>
              <option value="Norte">Norte</option>
              <option value="Sur">Sur</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant">
          <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
          <button className="btn-primary" onClick={handleGuardar} data-testid="user-form-save" disabled={guardando}>
            {guardando ? 'Guardando...' : editUser ? 'Guardar Cambios' : 'Crear Usuario'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
