import { cn } from '../../utils/helpers'

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
  ghost: 'btn-ghost',
}

const sizes = {
  sm: 'h-8 px-3 text-xs',
  md: '',
  lg: 'h-12 px-6 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  icon,
  ...props
}) {
  return (
    <button className={cn(variants[variant], sizes[size], className)} {...props}>
      {icon && <span className="w-4 h-4 flex items-center">{icon}</span>}
      {children}
    </button>
  )
}
