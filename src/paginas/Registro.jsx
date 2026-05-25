import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Eye, EyeOff, Mail, Lock, User, ArrowRight,
  Phone, CreditCard, Calendar
} from 'lucide-react'
import toast from 'react-hot-toast'
import usarAutenticacionTienda from '../tienda/autenticacionTienda'
import LogoZent from '../componentes/comunes/LogoZent'

// Valores deben coincidir con el enum TipoDocumento del backend
const TIPOS_DOCUMENTO = [
  { valor: 'Cedula',            etiqueta: 'Cédula de Ciudadanía' },
  { valor: 'Tarjeta_identidad', etiqueta: 'Tarjeta de Identidad' },
  { valor: 'Pasaporte',         etiqueta: 'Pasaporte' },
  { valor: 'Registro_civil',    etiqueta: 'Registro Civil' },
]

const Registro = () => {
  const navegar = useNavigate()
  const { registrar, cargando } = usarAutenticacionTienda()

  // Campos mapeados a la tabla USUARIOS
  const [formulario, setFormulario] = useState({
    nombresCompletos:  '',   // NOMBRES_COMPLETOS
    correo:            '',   // CORREO
    contrasena:        '',
    confirmarContrasena: '',
    documento:         '',   // DOCUMENTO
    tipoDocumento:     'Cedula', // TIPO_DOCUMENTO
    telefono:          '',   // TELEFONO
    fechaNacimiento:   '',   // FECHA_NACIMIENTO
  })
  const [mostrarContrasena, setMostrarContrasena] = useState(false)

  const manejarCambio = (e) => {
    setFormulario((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const manejarEnvio = async (e) => {
    e.preventDefault()
    if (!formulario.nombresCompletos || !formulario.correo || !formulario.documento || !formulario.contrasena) {
      toast.error('Completa los campos obligatorios')
      return
    }
    if (formulario.contrasena !== formulario.confirmarContrasena) {
      toast.error('Las contraseñas no coinciden')
      return
    }
    if (formulario.contrasena.length < 8) {
      toast.error('La contraseña debe tener mínimo 8 caracteres')
      return
    }
    try {
      const { confirmarContrasena, ...datosEnvio } = formulario
      await registrar(datosEnvio)
      toast.success('¡Cuenta creada! Inicia sesión.')
      navegar('/iniciar-sesion')
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al crear la cuenta')
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-12"
      style={{
        background: `
          radial-gradient(ellipse 70% 60% at 100% 0%, rgba(139,92,246,0.15) 0%, transparent 60%),
          radial-gradient(ellipse 60% 50% at 0% 100%, rgba(6,182,212,0.1) 0%, transparent 60%),
          #0d0d1a
        `,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }} className="w-full max-w-lg"
      >
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-3"><LogoZent tamano="lg" /></div>
          <p className="text-slate-400 text-sm">Crea tu cuenta y toma el control de tus finanzas</p>
        </div>

        <div className="rounded-2xl p-8" style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
        }}>
          <div className="mb-6">
            <h1 className="text-2xl font-display font-bold text-slate-100">Crear cuenta</h1>
            <p className="mt-1 text-sm text-slate-500">Todos los campos con * son obligatorios</p>
          </div>

          <form onSubmit={manejarEnvio} className="space-y-4">

            {/* Nombres completos */}
            <div>
              <label className="etiqueta">Nombres completos *</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="text" name="nombresCompletos" value={formulario.nombresCompletos}
                  onChange={manejarCambio} placeholder="Tu nombre completo"
                  className="input-premium pl-10" />
              </div>
            </div>

            {/* Correo */}
            <div>
              <label className="etiqueta">Correo electrónico *</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="email" name="correo" value={formulario.correo}
                  onChange={manejarCambio} placeholder="tu@correo.com"
                  className="input-premium pl-10" />
              </div>
            </div>

            {/* Tipo y número de documento */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="etiqueta">Tipo documento *</label>
                <select name="tipoDocumento" value={formulario.tipoDocumento}
                  onChange={manejarCambio} className="input-premium appearance-none">
                  {TIPOS_DOCUMENTO.map((t) => (
                    <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="etiqueta">Número *</label>
                <div className="relative">
                  <CreditCard size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                  <input type="text" name="documento" value={formulario.documento}
                    onChange={manejarCambio} placeholder="1234567890"
                    className="input-premium pl-10" />
                </div>
              </div>
            </div>

            {/* Teléfono y fecha de nacimiento */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="etiqueta">Teléfono</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                  <input type="tel" name="telefono" value={formulario.telefono}
                    onChange={manejarCambio} placeholder="+57 300 000 0000"
                    className="input-premium pl-10" />
                </div>
              </div>
              <div>
                <label className="etiqueta">Fecha de nacimiento</label>
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                  <input type="date" name="fechaNacimiento" value={formulario.fechaNacimiento}
                    onChange={manejarCambio} className="input-premium pl-10" />
                </div>
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label className="etiqueta">Contraseña *</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input
                  type={mostrarContrasena ? 'text' : 'password'}
                  name="contrasena" value={formulario.contrasena}
                  onChange={manejarCambio} placeholder="Mínimo 8 caracteres"
                  className="input-premium pl-10 pr-10" />
                <button type="button"
                  onClick={() => setMostrarContrasena((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }}>
                  {mostrarContrasena ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Confirmar contraseña */}
            <div>
              <label className="etiqueta">Confirmar contraseña *</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="password" name="confirmarContrasena"
                  value={formulario.confirmarContrasena}
                  onChange={manejarCambio} placeholder="Repite tu contraseña"
                  className="input-premium pl-10"
                  style={{
                    borderColor: formulario.confirmarContrasena &&
                      formulario.confirmarContrasena !== formulario.contrasena
                      ? 'rgba(244,63,94,0.5)' : undefined,
                  }} />
              </div>
              {formulario.confirmarContrasena && formulario.confirmarContrasena !== formulario.contrasena && (
                <p className="text-xs mt-1" style={{ color: '#fb7185' }}>Las contraseñas no coinciden</p>
              )}
            </div>

            {/* Botón */}
            <motion.button type="submit" disabled={cargando}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="btn-primario w-full flex items-center justify-center gap-2 mt-2"
              style={{ opacity: cargando ? 0.7 : 1 }}>
              {cargando ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creando cuenta...</>
              ) : (
                <>Crear mi cuenta <ArrowRight size={16} /></>
              )}
            </motion.button>
          </form>

          <div className="divisor-gradiente my-6" />

          <p className="text-center text-sm text-slate-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/iniciar-sesion" className="font-semibold" style={{ color: '#a5bbfd' }}>
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default Registro
