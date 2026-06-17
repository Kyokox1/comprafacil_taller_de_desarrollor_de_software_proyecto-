import { Bell, Search } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function Header({ title }) {
  const { user } = useAuth()

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-outline-variant shrink-0">
      <h1 className="text-lg font-semibold text-on-surface">{title}</h1>
      <div className="flex items-center gap-2">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text"
            placeholder="Buscar..."
            className="pl-9 pr-4 h-9 text-sm bg-surface-container-low border border-outline-variant rounded-full focus:outline-none focus:border-primary focus:bg-white transition-all w-52"
          />
        </div>
        <button className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors">
          <Bell size={18} className="text-on-surface-variant" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full" />
        </button>
      </div>
    </header>
  )
}
