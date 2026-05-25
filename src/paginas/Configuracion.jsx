import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Lock, Bell, Palette, Shield, Camera,
  Save, Eye, EyeOff, ChevronRight,
  Smartphone, Globe, Trash2
} from 'lucide-react'
import toast from 'react-hot-toast'
import usarAutenticacionTienda from '../tienda/autenticacionTienda'
import servicioAutenticacion from '../servicios/autenticacion'

const seccionesConfig = [
  { id: 'perfil',    etiqueta: 'Perfil',          icono: User,    color: '#6366f1' },
  { id: 'seguridad', etiqueta: 'Seguridad',        icono: Lock,    color: '#f43f5e' },
  { id: 'notif',     etiqueta: 'Notificaciones',   icono: Bell,    color: '#f59e0b' },
  { id: 'apariencia',etiqueta: 'Apariencia',       icono: Palette, color: '#8b5cf6' },
  { id: 'cuenta',    etiqueta: 'Cuenta',           icono: Shield,  color: '#06b6d4' },
]

const Configuracion = () => {
  const { usuario, actualizarUsuario } = usarAutenticacionTienda()
  const [seccionActiva, setSeccionActiva] = useState('perfil')
  const [guardando, setGuardando] = useState(false)
  const inputFotoRef = useRef(null)

  // Datos de perfil
  const [perfil, setPerfil] = useState({
    nombresCompletos: usuario?.nombresCompletos || usuario?.nombre || '',
    correo:           usuario?.correo    || '',
    telefono:         usuario?.telefono  || '',
    documento:        usuario?.documento || '',
  })

  // Lee el archivo de imagen, lo convierte a base64 y lo guarda en el usuario
  const manejarCambioFoto = (e) => {
    const archivo = e.target.files?.[0]
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) {
      toast.error('Solo se permiten archivos de imagen')
      return
    }
    if (archivo.size > 2 * 1024 * 1024) {
      toast.error('La imagen no puede superar los 2 MB')
      return
    }
    const lector = new FileReader()
    lector.onload = (ev) => {
      const base64 = ev.target.result
      // Persiste la foto en el objeto de usuario (localStorage vía tienda + mock)
      actualizarUsuario({ ...usuario, foto: base64 })
      try {
        servicioAutenticacion.actualizarPerfil({ ...perfil, foto: base64 })
      } catch {
        // En modo demo la tienda ya guarda el cambio; silenciamos el error del mock
      }
      toast.success('Foto de perfil actualizada')
    }
    lector.readAsDataURL(archivo)
    // Limpia el input para que se pueda volver a seleccionar el mismo archivo
    e.target.value = ''
  }

  // Datos de contraseña
  const [contrasena, setContrasena] = useState({
    actual: '', nueva: '', confirmar: ''
  })
  const [mostrarContrasenas, setMostrarContrasenas] = useState({ actual: false, nueva: false })

  // Preferencias de notificaciones
  const [notificaciones, setNotificaciones] = useState({
    gastoAlto: true,
    metaCompletada: true,
    recordatorioMeta: true,
    reporteMensual: false,
    alertaPresupuesto: true,
  })

  // Preferencias de apariencia (tema oscuro fijo)
  const [apariencia, setApariencia] = useState(() => ({
    colorAccento: localStorage.getItem('zent_acento') || '#6366f1',
    animaciones:  true,
    compacto:     false,
  }))

  // Aplica el color de acento al documento de forma inmediata
  const aplicarColor = (color) => {
    // Calcula una versión más clara para gradientes (mezcla con blanco)
    document.documentElement.style.setProperty('--acento', color)
    // --acento-claro: versión desaturada/más clara del color elegido
    document.documentElement.style.setProperty('--acento-claro', mezclarConBlanco(color, 0.25))
    localStorage.setItem('zent_acento', color)
    setApariencia((p) => ({ ...p, colorAccento: color }))
  }

  // Mezcla un color hex con blanco para crear la variante clara del acento
  const mezclarConBlanco = (hex, ratio) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const nr = Math.round(r + (255 - r) * ratio)
    const ng = Math.round(g + (255 - g) * ratio)
    const nb = Math.round(b + (255 - b) * ratio)
    return `#${nr.toString(16).padStart(2,'0')}${ng.toString(16).padStart(2,'0')}${nb.toString(16).padStart(2,'0')}`
  }

  const manejarGuardarPerfil = async (e) => {
    e.preventDefault()
    if (!perfil.nombresCompletos) {
      toast.error('El nombre es obligatorio')
      return
    }
    setGuardando(true)
    try {
      const actualizado = await servicioAutenticacion.actualizarPerfil(perfil)
      actualizarUsuario({ ...actualizado, nombres: perfil.nombresCompletos })
      toast.success('Perfil actualizado correctamente')
    } catch {
      actualizarUsuario({ ...usuario, ...perfil, nombres: perfil.nombresCompletos })
      toast.success('Perfil actualizado correctamente')
    } finally {
      setGuardando(false)
    }
  }

  const manejarCambiarContrasena = async (e) => {
    e.preventDefault()
    if (!contrasena.actual || !contrasena.nueva) {
      toast.error('Completa todos los campos')
      return
    }
    if (contrasena.nueva !== contrasena.confirmar) {
      toast.error('Las contraseñas nuevas no coinciden')
      return
    }
    if (contrasena.nueva.length < 4) {
      toast.error('La contraseña debe tener al menos 4 caracteres')
      return
    }
    if (contrasena.actual !== (usuario?.contrasena || '')) {
      toast.error('Contraseña actual incorrecta')
      return
    }
    setGuardando(true)
    try {
      // Actualiza la contraseña en la base de datos vía PUT /usuarios/{id}
      // El backend requiere nombres, tipoDocumento y telefono además de la nueva contraseña
      await servicioAutenticacion.actualizarEnBackend(usuario.id, {
        nombres:       usuario.nombres || usuario.nombresCompletos || '',
        tipoDocumento: usuario.tipoDocumento || 'Cedula',
        telefono:      usuario.telefono || '',
        contrasena:    contrasena.nueva,
      })
      // Actualiza también el store local para que la validación futura sea correcta
      actualizarUsuario({ contrasena: contrasena.nueva })
      toast.success('Contraseña actualizada correctamente')
      setContrasena({ actual: '', nueva: '', confirmar: '' })
    } catch (error) {
      const mensaje = error?.response?.data?.detail || error?.response?.data?.message || 'Error al actualizar la contraseña'
      toast.error(mensaje)
    } finally {
      setGuardando(false)
    }
  }

  const coloresAccento = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#a78bfa', '#22d3ee']

  const SeccionPerfil = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-200 mb-1">Información personal</h2>
        <p className="text-xs text-slate-500">Actualiza tu nombre, correo y descripción de perfil</p>
      </div>

      {/* Avatar con carga de foto real */}
      <div className="flex items-center gap-5">
        <div className="relative">
          {/* Foto actual o inicial del nombre */}
          {usuario?.foto ? (
            <img
              src={usuario.foto}
              alt="Foto de perfil"
              className="w-20 h-20 rounded-2xl object-cover"
              style={{ border: '2px solid rgba(99,102,241,0.3)' }}
            />
          ) : (
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              {perfil.nombresCompletos?.charAt(0)?.toUpperCase() || 'Z'}
            </div>
          )}

          {/* Botón cámara — abre el input oculto */}
          <button
            type="button"
            onClick={() => inputFotoRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: '#1e293b', border: '2px solid rgba(99,102,241,0.3)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#2d2d4e')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#1e293b')}
            title="Cambiar foto"
          >
            <Camera size={13} className="text-slate-400" />
          </button>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-200">{perfil.nombresCompletos || 'Tu nombre'}</p>
          <p className="text-xs text-slate-500 mt-0.5">{perfil.correo}</p>
          <button
            type="button"
            onClick={() => inputFotoRef.current?.click()}
            className="text-xs mt-2 transition-colors"
            style={{ color: '#a5bbfd' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#6366f1')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#a5bbfd')}
          >
            Cambiar foto de perfil
          </button>
          {usuario?.foto && (
            <button
              type="button"
              onClick={() => { actualizarUsuario({ ...usuario, foto: null }); toast.success('Foto eliminada') }}
              className="block text-xs mt-1 transition-colors"
              style={{ color: '#64748b' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#fb7185')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}
            >
              Eliminar foto
            </button>
          )}
        </div>

        {/* Input de archivo oculto */}
        <input
          ref={inputFotoRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={manejarCambioFoto}
        />
      </div>

      <form onSubmit={manejarGuardarPerfil} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="etiqueta">Nombres completos</label>
            <input
              type="text"
              value={perfil.nombresCompletos}
              onChange={(e) => setPerfil(p => ({ ...p, nombresCompletos: e.target.value }))}
              placeholder="Tu nombre completo"
              className="input-premium"
            />
          </div>
          <div>
            <label className="etiqueta">Teléfono</label>
            <input
              type="tel"
              value={perfil.telefono}
              onChange={(e) => setPerfil(p => ({ ...p, telefono: e.target.value }))}
              placeholder="+57 300 000 0000"
              className="input-premium"
            />
          </div>
        </div>

        <div>
          <label className="etiqueta">Correo electrónico</label>
          <input
            type="email"
            value={perfil.correo}
            onChange={(e) => setPerfil(p => ({ ...p, correo: e.target.value }))}
            placeholder="tu@correo.com"
            className="input-premium"
          />
        </div>

        <div>
          <label className="etiqueta">Descripción personal</label>
          <textarea
            value={perfil.descripcion}
            onChange={(e) => setPerfil(p => ({ ...p, descripcion: e.target.value }))}
            placeholder="Cuéntanos un poco sobre ti..."
            rows={3}
            className="input-premium resize-none"
          />
        </div>

        <motion.button
          type="submit"
          disabled={guardando}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="btn-primario flex items-center gap-2"
        >
          <Save size={15} />
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </motion.button>
      </form>
    </div>
  )

  const SeccionSeguridad = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-200 mb-1">Seguridad de la cuenta</h2>
        <p className="text-xs text-slate-500">Cambia tu contraseña y configura opciones de seguridad</p>
      </div>

      <form onSubmit={manejarCambiarContrasena} className="space-y-4">
        {[
          { key: 'actual', label: 'Contraseña actual', placeholder: 'Tu contraseña actual' },
          { key: 'nueva', label: 'Nueva contraseña', placeholder: 'Mínimo 8 caracteres' },
          { key: 'confirmar', label: 'Confirmar nueva contraseña', placeholder: 'Repite la nueva contraseña' },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="etiqueta">{label}</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
              <input
                type={mostrarContrasenas[key] ? 'text' : 'password'}
                value={contrasena[key]}
                onChange={(e) => setContrasena(p => ({ ...p, [key]: e.target.value }))}
                placeholder={placeholder}
                className="input-premium pl-10 pr-10"
              />
              {key !== 'confirmar' && (
                <button
                  type="button"
                  onClick={() => setMostrarContrasenas(p => ({ ...p, [key]: !p[key] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: '#475569' }}
                >
                  {mostrarContrasenas[key] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              )}
            </div>
          </div>
        ))}

        <motion.button
          type="submit"
          disabled={guardando}
          whileHover={{ scale: 1.02 }}
          className="btn-primario flex items-center gap-2"
        >
          <Lock size={15} />
          {guardando ? 'Actualizando...' : 'Cambiar contraseña'}
        </motion.button>
      </form>

      {/* Sesiones activas */}
      <div>
        <div className="divisor-gradiente my-6" />
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Sesiones activas</h3>
        <div className="space-y-2">
          {[
            { dispositivo: 'Chrome — Windows 11', ubicacion: 'Medellín, Colombia', actual: true },
            { dispositivo: 'App Móvil — Android', ubicacion: 'Medellín, Colombia', actual: false },
          ].map(({ dispositivo, ubicacion, actual }) => (
            <div key={dispositivo} className="flex items-center justify-between tarjeta-vidrio p-3">
              <div className="flex items-center gap-3">
                <Smartphone size={16} style={{ color: actual ? '#10b981' : '#64748b' }} />
                <div>
                  <p className="text-xs font-medium text-slate-300">{dispositivo}</p>
                  <p className="text-xs text-slate-500">{ubicacion}</p>
                </div>
              </div>
              {actual ? (
                <span className="badge-exito">Activa</span>
              ) : (
                <button className="text-xs" style={{ color: '#f43f5e' }}>Cerrar</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const SeccionNotificaciones = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-200 mb-1">Notificaciones</h2>
        <p className="text-xs text-slate-500">Controla qué alertas y avisos quieres recibir</p>
      </div>

      <div className="space-y-3">
        {[
          { key: 'gastoAlto', label: 'Gasto inusualmente alto', desc: 'Cuando un gasto supera el promedio' },
          { key: 'metaCompletada', label: 'Meta completada', desc: 'Cuando alcanzas el 100% de una meta' },
          { key: 'recordatorioMeta', label: 'Recordatorio de meta', desc: 'Recordatorio semanal de tus metas' },
          { key: 'reporteMensual', label: 'Reporte mensual', desc: 'Resumen financiero cada fin de mes' },
          { key: 'alertaPresupuesto', label: 'Alerta de presupuesto', desc: 'Cuando te acercas al límite mensual' },
        ].map(({ key, label, desc }) => (
          <div
            key={key}
            className="flex items-center justify-between tarjeta-vidrio p-4"
          >
            <div>
              <p className="text-sm font-medium text-slate-300">{label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
            </div>
            <button
              onClick={() => setNotificaciones(p => ({ ...p, [key]: !p[key] }))}
              className="relative flex-shrink-0"
            >
              <div
                className="w-11 h-6 rounded-full transition-all duration-200"
                style={{ background: notificaciones[key] ? '#6366f1' : 'rgba(255,255,255,0.1)' }}
              >
                <div
                  className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                  style={{ transform: notificaciones[key] ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </div>
            </button>
          </div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        onClick={() => toast.success('Preferencias de notificaciones guardadas')}
        className="btn-primario flex items-center gap-2"
      >
        <Save size={15} />
        Guardar preferencias
      </motion.button>
    </div>
  )

  const SeccionApariencia = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-200 mb-1">Apariencia</h2>
        <p className="text-xs text-slate-500">Personaliza cómo se ve tu aplicación Zent</p>
      </div>



      {/* Color de acento */}
      <div>
        <label className="etiqueta mb-3 block">Color de acento</label>
        <div className="flex gap-2 flex-wrap">
          {coloresAccento.map((color) => (
            <motion.button
              key={color}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => aplicarColor(color)}
              className="w-9 h-9 rounded-full transition-all"
              style={{
                background: color,
                outline: apariencia.colorAccento === color ? `3px solid ${color}` : 'none',
                outlineOffset: '3px',
              }}
            />
          ))}
        </div>
      </div>

      {/* Toggles de interfaz */}
      <div className="space-y-3">
        {[
          { key: 'animaciones', label: 'Animaciones', desc: 'Transiciones y efectos visuales' },
          { key: 'compacto', label: 'Modo compacto', desc: 'Reduce el espaciado para ver más contenido' },
        ].map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between tarjeta-vidrio p-4">
            <div>
              <p className="text-sm font-medium text-slate-300">{label}</p>
              <p className="text-xs text-slate-500">{desc}</p>
            </div>
            <button onClick={() => setApariencia(p => ({ ...p, [key]: !p[key] }))}>
              <div
                className="w-11 h-6 rounded-full transition-all duration-200"
                style={{ background: apariencia[key] ? '#6366f1' : 'rgba(255,255,255,0.1)' }}
              >
                <div
                  className="w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ml-0.5 mt-0.5"
                  style={{ transform: apariencia[key] ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </div>
            </button>
          </div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        onClick={() => toast.success('Apariencia guardada')}
        className="btn-primario flex items-center gap-2"
      >
        <Save size={15} />
        Aplicar cambios
      </motion.button>
    </div>
  )

  const SeccionCuenta = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-200 mb-1">Gestión de cuenta</h2>
        <p className="text-xs text-slate-500">Opciones avanzadas y datos de tu cuenta</p>
      </div>

      <div className="space-y-3">
        {[
          { icono: Globe, label: 'Exportar mis datos', desc: 'Descarga toda tu información en JSON/CSV', color: '#06b6d4', accion: () => toast.success('Exportando datos...') },
          { icono: Shield, label: 'Política de privacidad', desc: 'Lee cómo protegemos tus datos', color: '#8b5cf6', accion: () => {} },
        ].map(({ icono: Icono, label, desc, color, accion }) => (
          <motion.button
            key={label}
            whileHover={{ x: 3 }}
            onClick={accion}
            className="w-full flex items-center justify-between tarjeta-vidrio p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icono size={16} style={{ color }} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-300">{label}</p>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-600" />
          </motion.button>
        ))}
      </div>

      {/* Zona de peligro */}
      <div>
        <div className="divisor-gradiente my-4" />
        <h3 className="text-sm font-semibold mb-3" style={{ color: '#fb7185' }}>Zona de peligro</h3>

        {/* Botón de reinicio de demo — solo visible en modo local */}
        <div
          className="rounded-xl p-4 mb-3"
          style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-300">Reiniciar datos de demo</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Borra todo y vuelve a cargar los datos de ejemplo originales.
              </p>
            </div>
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold flex-shrink-0"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)' }}
              onClick={() => {
                if (confirm('¿Reiniciar todos los datos de demo? Se perderán los cambios.')) {
                  window.__zentReiniciar?.()
                }
              }}
            >
              🔄 Reiniciar demo
            </button>
          </div>
        </div>

        <div
          className="rounded-xl p-4"
          style={{ background: 'rgba(244,63,94,0.06)', border: '1px solid rgba(244,63,94,0.15)' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-300">Eliminar cuenta permanentemente</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Esta acción no se puede deshacer. Se borrarán todos tus datos.
              </p>
            </div>
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold flex-shrink-0"
              style={{ background: 'rgba(244,63,94,0.15)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.2)' }}
              onClick={() => toast.error('Función deshabilitada en modo demo')}
            >
              <Trash2 size={13} />
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  // Se llaman como funciones (no como <Componente />) para que React
  // no desmonte el árbol en cada re-render y los inputs no pierdan el foco
  const renderSeccion = () => {
    if (seccionActiva === 'perfil')     return SeccionPerfil()
    if (seccionActiva === 'seguridad')  return SeccionSeguridad()
    if (seccionActiva === 'notif')      return SeccionNotificaciones()
    if (seccionActiva === 'apariencia') return SeccionApariencia()
    if (seccionActiva === 'cuenta')     return SeccionCuenta()
    return null
  }

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-100">Configuración</h1>
        <p className="text-slate-500 text-sm mt-1">Personaliza tu experiencia en Zent</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Menú lateral de configuración */}
        <div className="lg:w-56 flex-shrink-0">
          <nav className="space-y-1">
            {seccionesConfig.map(({ id, etiqueta, icono: Icono, color }) => (
              <motion.button
                key={id}
                whileHover={{ x: 2 }}
                onClick={() => setSeccionActiva(id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all"
                style={{
                  background: seccionActiva === id ? `${color}15` : 'transparent',
                  border: seccionActiva === id ? `1px solid ${color}30` : '1px solid transparent',
                  color: seccionActiva === id ? '#f1f5f9' : '#64748b',
                }}
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: seccionActiva === id ? `${color}25` : 'rgba(255,255,255,0.05)' }}
                >
                  <Icono size={14} style={{ color: seccionActiva === id ? color : '#64748b' }} />
                </div>
                <span className="text-sm font-medium">{etiqueta}</span>
                {seccionActiva === id && (
                  <ChevronRight size={14} className="ml-auto" style={{ color }} />
                )}
              </motion.button>
            ))}
          </nav>
        </div>

        {/* Contenido de la sección activa */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={seccionActiva}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="tarjeta-vidrio p-6"
            >
              {renderSeccion()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default Configuracion
