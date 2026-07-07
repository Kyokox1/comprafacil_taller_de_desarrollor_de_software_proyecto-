import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Store, Lock, Mail } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { rutaInicioPorRol } from '../hooks/usePermissions'

export default function LoginPage() {
  const [email, setEmail] = useState('maria.garcia@comprafacil.bo')
  const [password, setPassword] = useState('demo1234')
  const [showPass, setShowPass] = useState(false)
  const { login, loading, error } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await login(email, password)
    if (result.ok) {
      // Redirigir según el rol del usuario que acaba de loguearse
      navigate(rutaInicioPorRol(result.usuario?.rol))
    }
  }

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Panel izquierdo de marca */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-primary p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Store size={22} className="text-white" />
          </div>
          <span className="text-xl font-bold text-white">CompraFacil</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            El ERP que impulsa tu supermercado
          </h2>
          <p className="text-white/70 text-lg leading-relaxed">
            Gestiona ventas, inventario y reportes desde una sola plataforma diseñada para el comercio boliviano.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              { v: '+2,400', l: 'Transacciones/día' },
              { v: '99.9%',  l: 'Disponibilidad' },
              { v: '< 1s',   l: 'Tiempo de venta' },
              { v: '100%',   l: 'Bolivia' },
            ].map(({ v, l }) => (
              <div key={l} className="bg-white/10 rounded-xl p-4">
                <p className="text-2xl font-bold text-white">{v}</p>
                <p className="text-white/60 text-sm mt-0.5">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/40 text-sm">© 2026 CompraFacil · Potosí, Bolivia</p>
      </div>

      {/* Panel de login */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Store size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-on-surface">CompraFacil</span>
          </div>

          <h1 className="text-3xl font-bold text-on-surface mb-2">Iniciar sesión</h1>
          <p className="text-on-surface-variant mb-8">Ingresa tus credenciales para continuar</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  data-testid="login-email"
                  className="input pl-9" placeholder="usuario@comprafacil.bo" required />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                <input type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  data-testid="login-password"
                  className="input pl-9 pr-10" placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-error-container rounded text-on-error-container text-sm">
                <span>⚠</span> {error}
              </div>
            )}

            <button type="submit" disabled={loading} data-testid="login-submit" className="btn-primary w-full h-11 text-base">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Verificando...
                </span>
              ) : 'Ingresar al Sistema'}
            </button>
          </form>

          {/* Caja de usuarios demo */}
          <div className="mt-6 p-4 bg-surface-container-low rounded-lg border border-outline-variant">
            <p className="text-xs text-on-surface-variant font-semibold uppercase tracking-wider mb-3">Usuarios de prueba (todos con demo1234)</p>
            <div className="space-y-1.5">
              {[
                { email: 'maria.garcia@comprafacil.bo',  rol: 'Administrador' },
                { email: 'ana.condori@comprafacil.bo',   rol: 'Supervisor' },
                { email: 'juan.mamani@comprafacil.bo',   rol: 'Cajero' },
                { email: 'rosa.flores@comprafacil.bo',   rol: 'Almacenista' },
              ].map(u => (
                <button key={u.email} onClick={() => setEmail(u.email)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded hover:bg-surface-container transition-colors text-left">
                  <span className="text-xs font-mono text-on-surface">{u.email}</span>
                  <span className="text-xs text-on-surface-variant ml-2 shrink-0">{u.rol}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-on-surface-variant mt-2 text-center">Clic en cualquier usuario para autocompletar</p>
          </div>
        </div>
      </div>
    </div>
  )
}
