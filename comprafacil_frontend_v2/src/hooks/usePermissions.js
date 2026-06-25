/**
 * Control de acceso basado en roles para CompraFacil.
 * Cada rol tiene una lista de rutas/módulos permitidos.
 */

export const PERMISOS = {
  admin: ['dashboard', 'pos', 'products', 'alerts', 'reports', 'users', 'audit'],
  supervisor: ['dashboard', 'pos', 'products', 'alerts', 'reports'],
  cajero: ['pos', 'alerts'],
  inventario: ['dashboard', 'products', 'alerts'],
}

export const ROL_LABELS = {
  admin: 'Administrador',
  supervisor: 'Supervisor',
  cajero: 'Cajero',
  inventario: 'Almacenista',
}

/**
 * Devuelve la ruta de inicio según el rol del usuario.
 * El cajero entra directo al POS, no al dashboard.
 */
export const rutaInicioPorRol = (rol) => {
  switch (rol) {
    case 'cajero': return '/pos'
    case 'inventario': return '/products'
    default: return '/dashboard'
  }
}

/**
 * Hook para verificar permisos del usuario autenticado.
 * Uso: const { puedeVer, rolLabel } = usePermissions()
 */
import { useAuth } from './useAuth'

export function usePermissions() {
  const { user } = useAuth()
  const rol = user?.rol || 'cajero'
  const permitidos = PERMISOS[rol] || []

  return {
    rol,
    rolLabel: ROL_LABELS[rol] || rol,
    puedeVer: (modulo) => permitidos.includes(modulo),
    rutaInicio: rutaInicioPorRol(rol),
  }
}
