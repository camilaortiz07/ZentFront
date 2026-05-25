import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import usarAutenticacionTienda from '../tienda/autenticacionTienda'
import LogoZent from '../componentes/comunes/LogoZent'

const IniciarSesion = () => {
  const navegar = useNavigate()
  const { iniciarSesion, cargando } = usarAutenticacionTienda()

  const [formulario, setFormulario] = useState({ correo: '', contrasena: '' })
  const [mostrarContrasena, setMostrarContrasena] = useState(false)

  const manejarCambio = (e) => {
    setFormulario((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const manejarEnvio = async (e) => {
    e.preventDefault()
    if (!formulario.correo || !formulario.contrasena) {
      toast.error('Por favor completa todos los campos')
      return
    }
    try {
      await iniciarSesion({ correo: formulario.correo, contrasena: formulario.contrasena })
      toast.success('¡Bienvenido de vuelta!')
      navegar('/tablero')
    } catch {
      toast.error('Correo o contraseña incorrectos')
    }
  }

  return (
    <div
      className="min-h-screen flex"
      style={{
        background: `
          radial-gradient(ellipse 80% 60% at 0% 0%, rgba(99,102,241,0.15) 0%, transparent 60%),
          radial-gradient(ellipse 60% 50% at 100% 100%, rgba(139,92,246,0.12) 0%, transparent 60%),
          #0d0d1a
        `,
      }}
    >
      {/* Panel izquierdo: formulario */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="mb-8">
            <LogoZent tamano="lg" />
            <p className="mt-3 text-slate-400 text-sm">
              Tu asistente financiero inteligente
            </p>
          </div>

          {/* Tarjeta del formulario */}
          <div
            className="rounded-2xl p-8"
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}
          >
            <div className="mb-6">
              <h1 className="text-2xl font-display font-bold text-slate-100">
                Bienvenido de vuelta
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Inicia sesión para continuar tu journey financiero
              </p>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-5">
              {/* Campo de correo */}
              <div>
                <label className="etiqueta">Correo electrónico</label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    style={{ color: '#475569' }}
                  />
                  <input
                    type="email"
                    name="correo"
                    value={formulario.correo}
                    onChange={manejarCambio}
                    placeholder="tu@correo.com"
                    className="input-premium pl-11"
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Campo de contraseña */}
              <div>
                <label className="etiqueta">Contraseña</label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    style={{ color: '#475569' }}
                  />
                  <input
                    type={mostrarContrasena ? 'text' : 'password'}
                    name="contrasena"
                    value={formulario.contrasena}
                    onChange={manejarCambio}
                    placeholder="Tu contraseña"
                    className="input-premium pl-11 pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarContrasena((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: '#475569' }}
                  >
                    {mostrarContrasena ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Botón de ingreso */}
              <motion.button
                type="submit"
                disabled={cargando}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primario w-full flex items-center justify-center gap-2 mt-2"
                style={{ opacity: cargando ? 0.7 : 1 }}
              >
                {cargando ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Ingresando...
                  </>
                ) : (
                  <>
                    Ingresar a Zent
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            </form>

            {/* Divisor */}
            <div className="divisor-gradiente my-6" />

            {/* Enlace a registro */}
            <p className="text-center text-sm text-slate-500">
              ¿Nuevo en Zent?{' '}
              <Link
                to="/registro"
                className="font-semibold transition-colors"
                style={{ color: '#a5bbfd' }}
                onMouseEnter={(e) => (e.target.style.color = '#6366f1')}
                onMouseLeave={(e) => (e.target.style.color = '#a5bbfd')}
              >
                Crea tu cuenta gratis
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Panel derecho: ilustración/branding */}
      <div
        className="hidden lg:flex flex-1 items-center justify-center p-12 relative overflow-hidden"
        style={{
          background: 'rgba(99, 102, 241, 0.05)',
          borderLeft: '1px solid rgba(99, 102, 241, 0.1)',
        }}
      >
        {/* Orbes decorativos */}
        <div
          className="orbe w-96 h-96 -top-20 -right-20"
          style={{ background: '#6366f1' }}
        />
        <div
          className="orbe w-64 h-64 bottom-10 left-10"
          style={{ background: '#8b5cf6' }}
        />
        <div
          className="orbe w-48 h-48 top-1/2 right-20"
          style={{ background: '#06b6d4', opacity: 0.1 }}
        />

        {/* Contenido decorativo */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative z-10 text-center max-w-sm"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="text-8xl mb-8"
          >
            💸
          </motion.div>

          <h2 className="text-3xl font-display font-bold mb-4">
            <span className="texto-gradiente">Controla cada peso</span>
          </h2>
          <p className="text-slate-400 leading-relaxed">
            Registra tus microgastos, define metas de ahorro y toma el control
            total de tus finanzas personales con Zent.
          </p>

          {/* Tarjetas de características */}
          <div className="mt-8 space-y-3 text-left">
            {[
              { icono: '⚡', texto: 'Registro instantáneo de gastos' },
              { icono: '🎯', texto: 'Metas de ahorro gamificadas' },
              { icono: '📊', texto: 'Análisis financiero inteligente' },
            ].map(({ icono, texto }) => (
              <motion.div
                key={texto}
                whileHover={{ x: 5 }}
                className="flex items-center gap-3 tarjeta-vidrio px-4 py-3"
              >
                <span className="text-xl">{icono}</span>
                <span className="text-sm text-slate-300">{texto}</span>
                <Sparkles size={12} className="ml-auto" style={{ color: '#6366f1' }} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default IniciarSesion
