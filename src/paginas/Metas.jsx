import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Target, Trash2, Pencil, Zap, Award, Flame,
  TrendingUp, Calendar, DollarSign, Star, Trophy
} from 'lucide-react'
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import toast from 'react-hot-toast'
import usarMetasTienda from '../tienda/metasTienda'
import Modal from '../componentes/comunes/Modal'
import EstadoVacio from '../componentes/comunes/EstadoVacio'
import BarraProgreso from '../componentes/comunes/BarraProgreso'
import { formatearMoneda, formatearFecha, calcularPorcentaje } from '../utilidades/formato'

const formularioVacio = {
  nombre: '',
  descripcion: '',
  montoObjetivo: '',
  montoActual: '',
  fechaLimite: '',
  color: '#6366f1',
}

const coloresDisponibles = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#a78bfa']

// Las metas vienen siempre del mock (localStorage); no hay datos hardcodeados aquí

const datosProgresoXP = [
  { semana: 'S1', xp: 200 },
  { semana: 'S2', xp: 450 },
  { semana: 'S3', xp: 380 },
  { semana: 'S4', xp: 620 },
  { semana: 'S5', xp: 800 },
]

// Tarjeta individual de meta con progreso animado
const TarjetaMeta = ({ meta, onEditar, onEliminar, onAhorrar }) => {
  const porcentaje = calcularPorcentaje(meta.montoActual, meta.montoObjetivo)
  const completada = porcentaje >= 100

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -3 }}
      className="tarjeta-vidrio p-5 relative overflow-hidden group"
      style={{
        border: completada ? `1px solid ${meta.color}50` : undefined,
        boxShadow: completada ? `0 0 20px ${meta.color}20` : undefined,
      }}
    >
      {/* Borde superior con color de la meta */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg, ${meta.color}, ${meta.color}40)` }}
      />

      {/* Orbe decorativo */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full"
        style={{ background: `${meta.color}12`, filter: 'blur(15px)' }}
      />

      {/* Encabezado */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: meta.color }}
            />
            <h3 className="text-sm font-semibold text-slate-200">{meta.nombre}</h3>
            {completada && (
              <span className="badge-exito text-xs">¡Completada!</span>
            )}
          </div>
          {meta.descripcion && (
            <p className="text-xs text-slate-500">{meta.descripcion}</p>
          )}
        </div>

        {/* Porcentaje circular */}
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
          style={{
            background: `conic-gradient(${meta.color} ${porcentaje * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
            boxShadow: `0 0 10px ${meta.color}40`,
          }}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: '#0d0d1a', color: meta.color }}
          >
            {porcentaje}%
          </div>
        </div>
      </div>

      {/* Montos */}
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-lg font-bold text-slate-100">
          {formatearMoneda(meta.montoActual)}
        </span>
        <span className="text-xs text-slate-500">
          de {formatearMoneda(meta.montoObjetivo)}
        </span>
      </div>

      {/* Barra de progreso */}
      <BarraProgreso
        porcentaje={porcentaje}
        color={`linear-gradient(90deg, ${meta.color}, ${meta.color}99)`}
        altura={6}
        mostrarPorcentaje={false}
        className="mb-3"
      />

      {/* Fecha límite */}
      {meta.fechaLimite && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
          <Calendar size={11} />
          <span>Límite: {formatearFecha(meta.fechaLimite)}</span>
        </div>
      )}

      {/* Acciones */}
      <div className="flex gap-2">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onAhorrar(meta)}
          className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
          style={{
            background: `${meta.color}20`,
            color: meta.color,
            border: `1px solid ${meta.color}30`,
          }}
        >
          + Agregar ahorro
        </motion.button>

        <button
          onClick={() => onEditar(meta)}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
          style={{ color: '#6366f1', background: 'rgba(99,102,241,0.1)' }}
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={() => onEliminar(meta.id)}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
          style={{ color: '#f43f5e', background: 'rgba(244,63,94,0.1)' }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </motion.div>
  )
}

const Metas = () => {
  const { metas, logros, estadisticasXP, cargando, cargarMetas, cargarLogros, cargarEstadisticasXP,
    crearMeta, actualizarMeta, eliminarMeta, agregarAhorro } = usarMetasTienda()

  const [modalMeta, setModalMeta] = useState(false)
  const [modalAhorro, setModalAhorro] = useState(false)
  const [metaEditando, setMetaEditando] = useState(null)
  const [metaAhorrando, setMetaAhorrando] = useState(null)
  const [formulario, setFormulario] = useState(formularioVacio)
  const [montoAhorro, setMontoAhorro] = useState('')

  useEffect(() => {
    cargarMetas()
    cargarLogros()
    cargarEstadisticasXP()
  }, [])

  const listaMetas = metas
  const xp = estadisticasXP || { xpActual: 0, xpParaSiguienteNivel: 500, nivel: 1, nombreNivel: 'Principiante', rachaDias: 0 }

  const abrirModalCrear = () => {
    setMetaEditando(null)
    setFormulario(formularioVacio)
    setModalMeta(true)
  }

  const abrirModalEditar = (meta) => {
    setMetaEditando(meta)
    setFormulario({
      nombre: meta.nombre,
      descripcion: meta.descripcion || '',
      montoObjetivo: meta.montoObjetivo,
      montoActual: meta.montoActual,
      fechaLimite: meta.fechaLimite || '',
      color: meta.color || '#6366f1',
    })
    setModalMeta(true)
  }

  const abrirModalAhorro = (meta) => {
    setMetaAhorrando(meta)
    setMontoAhorro('')
    setModalAhorro(true)
  }

  const manejarGuardarMeta = async (e) => {
    e.preventDefault()
    if (!formulario.nombre || !formulario.montoObjetivo) {
      toast.error('Nombre y monto objetivo son obligatorios')
      return
    }
    try {
      const datos = {
        ...formulario,
        montoObjetivo: parseFloat(formulario.montoObjetivo),
        montoActual: parseFloat(formulario.montoActual) || 0,
      }
      if (metaEditando) {
        await actualizarMeta(metaEditando.id, datos)
        toast.success('Meta actualizada')
      } else {
        await crearMeta(datos)
        toast.success('¡Meta creada! +50 XP')
      }
      setModalMeta(false)
    } catch {
      toast.error('Error al guardar la meta')
    }
  }

  const manejarAgregarAhorro = async (e) => {
    e.preventDefault()
    if (!montoAhorro || parseFloat(montoAhorro) <= 0) {
      toast.error('Ingresa un monto válido')
      return
    }
    try {
      await agregarAhorro(metaAhorrando.id, parseFloat(montoAhorro))
      toast.success(`¡Ahorro registrado! +${Math.round(parseFloat(montoAhorro) / 1000)} XP`)
      setModalAhorro(false)
    } catch {
      toast.error('Error al registrar el ahorro')
    }
  }

  const manejarEliminar = async (id) => {
    try {
      await eliminarMeta(id)
      toast.success('Meta eliminada')
    } catch {
      toast.error('No se pudo eliminar la meta')
    }
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">Metas de Ahorro</h1>
          <p className="text-slate-500 text-sm mt-1">
            Define tus objetivos y gana experiencia mientras ahorras
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={abrirModalCrear}
          className="btn-primario flex items-center gap-2"
        >
          <Plus size={16} />
          Nueva meta
        </motion.button>
      </div>

      {/* Panel de gamificación */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="tarjeta-vidrio p-6"
        style={{ border: '1px solid rgba(99,102,241,0.2)' }}
      >
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Nivel y XP */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  boxShadow: '0 0 30px rgba(99,102,241,0.4)',
                }}
              >
                <span className="text-3xl font-display font-bold text-white">{xp.nivel}</span>
              </div>
              <div
                className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: '#f59e0b' }}
              >
                <Star size={12} className="text-white" />
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Nivel actual</p>
              <h2 className="text-xl font-display font-bold text-slate-100">{xp.nombreNivel}</h2>
              <BarraProgreso
                porcentaje={Math.round((xp.xpActual / xp.xpParaSiguienteNivel) * 100)}
                etiqueta={`${xp.xpActual} / ${xp.xpParaSiguienteNivel} XP`}
                altura={6}
                className="w-48 mt-2"
              />
            </div>
          </div>

          {/* Divisor vertical */}
          <div className="hidden lg:block w-px bg-white/[0.06]" />

          {/* Estadísticas de gamificación */}
          <div className="flex flex-wrap gap-6">
            {[
              { icono: Flame, valor: `${xp.rachaDias} días`, label: 'Racha actual', color: '#f59e0b' },
              { icono: Trophy, valor: listaMetas.filter(m => calcularPorcentaje(m.montoActual, m.montoObjetivo) >= 100).length, label: 'Metas logradas', color: '#10b981' },
              { icono: Zap, valor: `${xp.xpActual} XP`, label: 'Experiencia total', color: '#6366f1' },
            ].map(({ icono: Icono, valor, label, color }) => (
              <div key={label} className="text-center">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2"
                  style={{ background: `${color}20` }}
                >
                  <Icono size={18} style={{ color }} />
                </div>
                <p className="text-lg font-bold text-slate-100">{valor}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          {/* Mini gráfica de progreso XP */}
          <div className="flex-1 min-w-0 hidden xl:block">
            <p className="text-xs text-slate-500 mb-2">XP ganada por semana</p>
            <ResponsiveContainer width="100%" height={60}>
              <AreaChart data={datosProgresoXP} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gradXP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="xp" stroke="#6366f1" strokeWidth={2} fill="url(#gradXP)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Grid de metas */}
      <div>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Mis Metas ({listaMetas.length})
        </h2>

        {listaMetas.length === 0 ? (
          <EstadoVacio
            icono="🎯"
            titulo="Aún no tienes metas"
            descripcion="Crea tu primera meta de ahorro y comienza a ganar experiencia."
            accion={abrirModalCrear}
            textoAccion="Crear primera meta"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence>
              {listaMetas.map((meta) => (
                <TarjetaMeta
                  key={meta.id}
                  meta={meta}
                  onEditar={abrirModalEditar}
                  onEliminar={manejarEliminar}
                  onAhorrar={abrirModalAhorro}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Logros desbloqueados */}
      {logros.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="tarjeta-vidrio p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Award size={18} style={{ color: '#f59e0b' }} />
            <h2 className="text-sm font-semibold text-slate-200">Logros</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {logros.map((logro) => (
              <motion.div
                key={logro.id}
                whileHover={{ scale: 1.05 }}
                className="flex flex-col items-center text-center p-3 rounded-xl transition-all"
                style={{
                  background: logro.desbloqueado ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.03)',
                  border: logro.desbloqueado ? '1px solid rgba(245,158,11,0.2)' : '1px solid rgba(255,255,255,0.05)',
                  opacity: logro.desbloqueado ? 1 : 0.4,
                }}
              >
                <span className="text-3xl mb-2">{logro.icono}</span>
                <p className="text-xs font-semibold text-slate-300">{logro.nombre}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-tight">{logro.descripcion}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Modal crear/editar meta */}
      <Modal
        abierto={modalMeta}
        alCerrar={() => setModalMeta(false)}
        titulo={metaEditando ? 'Editar meta' : 'Crear nueva meta'}
      >
        <form onSubmit={manejarGuardarMeta} className="space-y-4">
          <div>
            <label className="etiqueta">Nombre de la meta *</label>
            <input
              type="text"
              value={formulario.nombre}
              onChange={(e) => setFormulario(p => ({ ...p, nombre: e.target.value }))}
              placeholder="Ej: Viaje a Europa"
              className="input-premium"
            />
          </div>

          <div>
            <label className="etiqueta">Descripción</label>
            <textarea
              value={formulario.descripcion}
              onChange={(e) => setFormulario(p => ({ ...p, descripcion: e.target.value }))}
              placeholder="¿Para qué es esta meta?"
              rows={2}
              className="input-premium resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="etiqueta">Monto objetivo *</label>
              <div className="relative">
                <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
                <input
                  type="number"
                  value={formulario.montoObjetivo}
                  onChange={(e) => setFormulario(p => ({ ...p, montoObjetivo: e.target.value }))}
                  placeholder="0"
                  className="input-premium pl-10"
                />
              </div>
            </div>
            <div>
              <label className="etiqueta">Ahorrado hasta ahora</label>
              <div className="relative">
                <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
                <input
                  type="number"
                  value={formulario.montoActual}
                  onChange={(e) => setFormulario(p => ({ ...p, montoActual: e.target.value }))}
                  placeholder="0"
                  className="input-premium pl-10"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="etiqueta">Fecha límite</label>
            <div className="relative">
              <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
              <input
                type="date"
                value={formulario.fechaLimite}
                onChange={(e) => setFormulario(p => ({ ...p, fechaLimite: e.target.value }))}
                className="input-premium pl-10"
              />
            </div>
          </div>

          <div>
            <label className="etiqueta">Color identificador</label>
            <div className="flex gap-2 mt-1">
              {coloresDisponibles.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormulario(p => ({ ...p, color }))}
                  className="w-8 h-8 rounded-full transition-transform hover:scale-110"
                  style={{
                    background: color,
                    ring: formulario.color === color ? `3px solid white` : undefined,
                    outline: formulario.color === color ? `2px solid ${color}` : 'none',
                    outlineOffset: '2px',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalMeta(false)} className="btn-secundario flex-1">
              Cancelar
            </button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primario flex-1"
            >
              {metaEditando ? 'Guardar cambios' : 'Crear meta'}
            </motion.button>
          </div>
        </form>
      </Modal>

      {/* Modal agregar ahorro */}
      <Modal
        abierto={modalAhorro}
        alCerrar={() => setModalAhorro(false)}
        titulo="Agregar ahorro"
        ancho="max-w-sm"
      >
        {metaAhorrando && (
          <form onSubmit={manejarAgregarAhorro} className="space-y-4">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">💰</div>
              <p className="text-sm text-slate-400">
                Agregando a: <span className="font-semibold text-slate-200">{metaAhorrando.nombre}</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {formatearMoneda(metaAhorrando.montoActual)} / {formatearMoneda(metaAhorrando.montoObjetivo)}
              </p>
            </div>

            <div>
              <label className="etiqueta">Monto a ahorrar</label>
              <div className="relative">
                <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
                <input
                  type="number"
                  value={montoAhorro}
                  onChange={(e) => setMontoAhorro(e.target.value)}
                  placeholder="¿Cuánto vas a ahorrar hoy?"
                  className="input-premium pl-10"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={() => setModalAhorro(false)} className="btn-secundario flex-1">
                Cancelar
              </button>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                className="btn-primario flex-1 flex items-center justify-center gap-2"
                style={{ background: `linear-gradient(135deg, ${metaAhorrando.color}, ${metaAhorrando.color}aa)` }}
              >
                <Zap size={14} />
                Ahorrar
              </motion.button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}

export default Metas
