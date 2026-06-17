import { clsx } from 'clsx'

export function cn(...inputs) {
  return clsx(inputs)
}

export function formatCurrency(amount, currency = 'Bs') {
  return `${currency} ${amount.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('es-BO', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function getStockStatus(stock, minStock) {
  if (stock === 0) return { label: 'Agotado', variant: 'error' }
  if (stock <= minStock) return { label: 'Bajo', variant: 'warning' }
  return { label: 'Normal', variant: 'success' }
}
