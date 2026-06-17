import { cn } from '../../utils/helpers'

export default function StatCard({ title, value, subtitle, icon: Icon, trend, trendLabel, color = 'primary' }) {
  const colors = {
    primary: 'bg-[#d1fae5] text-primary',
    blue: 'bg-blue-100 text-blue-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
  }

  return (
    <div className="card p-5 flex items-start gap-4">
      {Icon && (
        <div className={cn('flex-shrink-0 w-11 h-11 rounded-lg flex items-center justify-center', colors[color])}>
          <Icon size={22} strokeWidth={2} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant truncate">{title}</p>
        <p className="text-2xl font-bold text-on-surface mt-0.5">{value}</p>
        {(subtitle || trend !== undefined) && (
          <div className="flex items-center gap-2 mt-1">
            {trend !== undefined && (
              <span className={cn('text-xs font-semibold', trend >= 0 ? 'text-primary' : 'text-error')}>
                {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
              </span>
            )}
            {(trendLabel || subtitle) && (
              <span className="text-xs text-on-surface-variant">{trendLabel || subtitle}</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
