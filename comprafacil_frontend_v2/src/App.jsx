import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { PERMISOS, rutaInicioPorRol } from './hooks/usePermissions'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import POSPage from './pages/POSPage'
import ProductsPage from './pages/ProductsPage'
import InventoryPage from './pages/InventoryPage'
import AlertsPage from './pages/AlertsPage'
import ReportsPage from './pages/ReportsPage'
import UsersPage from './pages/UsersPage'
import AuditPage from './pages/AuditPage'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RoleRoute({ modulo, children }) {
  const { user } = useAuth()
  const rol = user?.rol || 'cajero'
  const permitidos = PERMISOS[rol] || []
  if (!permitidos.includes(modulo)) {
    return <Navigate to={rutaInicioPorRol(rol)} replace />
  }
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  const homeRuta = user ? rutaInicioPorRol(user.rol) : '/login'

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeRuta} replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to={homeRuta} replace />} />
        <Route path="dashboard" element={<RoleRoute modulo="dashboard"><DashboardPage /></RoleRoute>} />
        <Route path="pos"       element={<RoleRoute modulo="pos"><POSPage /></RoleRoute>} />
        <Route path="products"  element={<RoleRoute modulo="products"><ProductsPage /></RoleRoute>} />
        <Route path="inventory" element={<RoleRoute modulo="products"><InventoryPage /></RoleRoute>} />
        <Route path="alerts"    element={<RoleRoute modulo="alerts"><AlertsPage /></RoleRoute>} />
        <Route path="reports"   element={<RoleRoute modulo="reports"><ReportsPage /></RoleRoute>} />
        <Route path="users"     element={<RoleRoute modulo="users"><UsersPage /></RoleRoute>} />
        <Route path="audit"     element={<RoleRoute modulo="audit"><AuditPage /></RoleRoute>} />
      </Route>
      <Route path="*" element={<Navigate to={homeRuta} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
