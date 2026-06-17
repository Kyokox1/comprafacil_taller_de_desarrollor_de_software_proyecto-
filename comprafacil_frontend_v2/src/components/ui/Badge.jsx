import { cn } from '../../utils/helpers'

const variants = {
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  error: 'bg-error-container text-on-error-container',
  info: 'bg-surface-container-highest text-on-surface-variant',
  primary: 'bg-[#d1fae5] text-primary',
  purple: 'bg-purple-100 text-purple-800',
  blue: 'bg-blue-100 text-blue-800',
}

export default function Badge({ children, variant = 'info', className }) {
  return (
    <span className={cn('badge', variants[variant], className)}>
      {children}
    </span>
  )
}
