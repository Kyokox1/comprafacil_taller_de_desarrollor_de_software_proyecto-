import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/pos': 'Punto de Venta',
  '/products': 'Gestión de Productos',
  '/inventory': 'Inventario',
  '/alerts': 'Alertas de Reposición',
  '/reports': 'Reportes Ejecutivos',
  '/users': 'Gestión de Usuarios',
  '/audit': 'Auditoría y Logs',
}

export default function AppLayout() {
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'CompraFacil'

  // POS is full-screen, skip regular layout
  if (location.pathname === '/pos') {
    return <Outlet />
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
