import { cn } from '../../utils/helpers'

export default function Input({ label, error, icon, className, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-4 h-4">
            {icon}
          </span>
        )}
        <input
          className={cn('input', icon && 'pl-9', error && 'border-error focus:border-error focus:ring-error/20', className)}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  )
}
