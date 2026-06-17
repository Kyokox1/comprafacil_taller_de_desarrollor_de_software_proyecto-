import { useState } from 'react'
import { Plus, Edit2, UserX, Shield } from 'lucide-react'
import Card, { CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import DataTable from '../components/ui/DataTable'
import Modal from '../components/ui/Modal'
import { users, roles } from '../data/mockData'

const roleConfig = {
  admin: { label: 'Administrador', variant: 'purple' },
  supervisor: { label: 'Supervisor', variant: 'info' },
  cajero: { label: 'Cajero', variant: 'success' },
  inventario: { label: 'Inventario', variant: 'warning' },
}

export default function UsersPage() {
  const [showModal, setShowModal] = useState(false)

  const columns = [
    {
      key: 'name', label: 'Usuario',
      render: (v, row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary text-xs font-bold shrink-0">
            {v.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div>
            <p className="font-medium text-on-surface">{v}</p>
            <p className="text-xs text-on-surface-variant">{row.email}</p>
          </div>
        </div>
      )
    },
    {
      key: 'role', label: 'Rol',
      render: v => {
        const cfg = roleConfig[v]
        return <Badge variant={cfg.variant}>{cfg.label}</Badge>
      }
    },
    { key: 'branch', label: 'Sucursal' },
    {
      key: 'status', label: 'Estado',
      render: v => <Badge variant={v === 'activo' ? 'success' : 'error'}>{v === 'activo' ? 'Activo' : 'Inactivo'}</Badge>
    },
    { key: 'lastLogin', label: 'Último Acceso', render: v => <span className="text-xs text-on-surface-variant">{v}</span> },
    {
      key: 'id', label: 'Acciones',
      render: () => (
        <div className="flex gap-1">
          <button className="btn-ghost p-1.5"><Edit2 size={14} /></button>
          <button className="btn-ghost p-1.5"><Shield size={14} /></button>
          <button className="btn-ghost p-1.5 hover:text-error hover:bg-red-50"><UserX size={14} /></button>
        </div>
      )
    },
  ]

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Total Usuarios</p>
          <p className="text-3xl font-bold text-on-surface mt-1">{users.length}</p>
        </div>
        {roles.map(r => (
          <div key={r.id} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{r.label}s</p>
            <p className="text-3xl font-bold text-on-surface mt-1">
              {users.filter(u => u.role === r.id).length}
            </p>
          </div>
        ))}
      </div>

      <Card padding={false}>
        <div className="flex items-center justify-between p-5 border-b border-outline-variant">
          <div>
            <h3 className="text-base font-semibold text-on-surface">Directorio de Personal</h3>
            <p className="text-sm text-on-surface-variant mt-0.5">{users.length} usuarios registrados</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus size={16} /> Nuevo Usuario
          </button>
        </div>
        <div className="p-5">
          <DataTable columns={columns} data={users} />
        </div>
      </Card>

      {/* Permissions matrix */}
      <Card>
        <CardHeader title="Matriz de Permisos" subtitle="Acceso por rol al sistema" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-outline-variant">
                <th className="table-header pb-3 text-left pr-6">Módulo</th>
                {roles.map(r => (
                  <th key={r.id} className="table-header pb-3 text-center px-4">{r.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { module: 'Dashboard', perms: [true, true, true, true] },
                { module: 'Punto de Venta', perms: [true, true, true, false] },
                { module: 'Productos', perms: [true, true, false, true] },
                { module: 'Inventario', perms: [true, true, false, true] },
                { module: 'Reportes', perms: [true, true, false, false] },
                { module: 'Usuarios', perms: [true, false, false, false] },
                { module: 'Auditoría', perms: [true, false, false, false] },
              ].map(row => (
                <tr key={row.module} className="table-row">
                  <td className="py-3 pr-6 font-medium text-on-surface">{row.module}</td>
                  {row.perms.map((has, i) => (
                    <td key={i} className="py-3 px-4 text-center">
                      {has
                        ? <span className="text-primary font-bold">✓</span>
                        : <span className="text-outline-variant">—</span>
                      }
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nuevo Usuario">
        <div className="space-y-4">
          {[
            { label: 'Nombre Completo', placeholder: 'Ej: Juan Mamani', type: 'text' },
            { label: 'Correo Electrónico', placeholder: 'usuario@comprafacil.bo', type: 'email' },
            { label: 'Contraseña Temporal', placeholder: '••••••••', type: 'password' },
          ].map(f => (
            <div key={f.label}>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">{f.label}</label>
              <input type={f.type} placeholder={f.placeholder} className="input" />
            </div>
          ))}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Rol</label>
            <select className="input">
              {roles.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">Sucursal</label>
            <select className="input">
              <option>Central</option>
              <option>Norte</option>
              <option>Sur</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant">
          <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
          <button className="btn-primary" onClick={() => setShowModal(false)}>Crear Usuario</button>
        </div>
      </Modal>
    </div>
  )
}
