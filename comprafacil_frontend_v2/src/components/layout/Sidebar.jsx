import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Package,
  AlertTriangle, BarChart3, Users, ScrollText, LogOut, Store
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pos', icon: ShoppingCart, label: 'Punto de Venta' },
  { to: '/products', icon: Package, label: 'Productos' },
  
  { to: '/alerts', icon: AlertTriangle, label: 'Alertas' },
  { to: '/reports', icon: BarChart3, label: 'Reportes' },
  { to: '/users', icon: Users, label: 'Usuarios' },
  { to: '/audit', icon: ScrollText, label: 'Auditoría' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="flex flex-col w-60 h-screen bg-white border-r border-outline-variant shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-outline-variant">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
          <Store size={20} className="text-on-primary" />
        </div>
        <div>
          <p className="text-sm font-bold text-on-surface leading-none">CompraFacil</p>
          <p className="text-xs text-on-surface-variant mt-0.5">Sistema ERP</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={18} strokeWidth={2} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-outline-variant">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded mb-1">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary text-xs font-bold shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-on-surface truncate">{user?.name}</p>
            <p className="text-xs text-on-surface-variant capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-error hover:bg-red-50 hover:text-error"
        >
          <LogOut size={18} strokeWidth={2} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  )
}
