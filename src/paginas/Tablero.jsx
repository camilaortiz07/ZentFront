import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp, TrendingDown, Wallet, Target, Store,
  ArrowUpRight, Lightbulb, Zap, Award, RefreshCw,
} from 'lucide-react'
import usarAutenticacionTienda from '../tienda/autenticacionTienda'
import usarGastosTienda        from '../tienda/gastosTienda'
import usarMetasTienda         from '../tienda/metasTienda'
import usarComercioTienda      from '../tienda/comercioTienda'
import { formatearMoneda, nombreMesActual } from '../utilidades/formato'
import BarraProgreso from '../componentes/comunes/BarraProgreso'

// ── Recomendaciones dinámicas basadas en datos reales ─────────────────────────

function generarRecomendaciones(gastosMes, totalMes, metas, gastos) {
  const recomendaciones = []

  if (gastosMes.length === 0) {
    recomendaciones.push({
      icono: '📝',
      mensaje: 'Aún no tienes gastos este mes. Empieza a registrarlos para recibir recomendaciones personalizadas.',
      color: '#6366f1',
    })
  } else {
    // Categoría con mayor gasto
    const porCategoria = {}
    gastosMes.forEach(g => {
      const cat = g.categoria?.nombre || 'Sin categoría'
      porCategoria[cat] = (porCategoria[cat] || 0) + (g.valor || 0)
    })
    const [catMayor, totalCat] = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0]
    const pct = Math.round((totalCat / totalMes) * 100)

    if (pct > 50) {
      recomendaciones.push({
        icono: '⚠️',
        mensaje: `El ${pct}% de tus gastos este mes son en "${catMayor}" (${formatearMoneda(totalCat)}). Considera diversificar o reducir en esta categoría.`,
        color: '#f43f5e',
      })
    } else {
      recomendaciones.push({
        icono: '📊',
        mensaje: `Tu mayor gasto este mes es "${catMayor}" con ${formatearMoneda(totalCat)} (${pct}% del total). Buen control financiero.`,
        color: '#f59e0b',
      })
    }

    // Gasto más alto del mes
    const gastoMayor = gastosMes.reduce((max, g) => (g.valor || 0) > (max.valor || 0) ? g : max, gastosMes[0])
    if (gastoMayor.valor > 100000) {
      recomendaciones.push({
        icono: '💡',
        mensaje: `Tu gasto más alto fue "${gastoMayor.descripcion}" por ${formatearMoneda(gastoMayor.valor)}. Evalúa si este tipo de gastos son recurrentes.`,
        color: '#f59e0b',
      })
    }

    // Frecuencia de registro
    if (gastosMes.length >= 10) {
      recomendaciones.push({
        icono: '🏆',
        mensaje: `¡Llevas ${gastosMes.length} gastos registrados este mes! La constancia en el registro es clave para controlar tus finanzas.`,
        color: '#10b981',
      })
    }
  }

  // Metas
  if (metas.length === 0) {
    recomendaciones.push({
      icono: '🎯',
      mensaje: 'No tienes metas de ahorro activas. Crear una meta te ayuda a mantener el enfoque financiero a largo plazo.',
      color: '#8b5cf6',
    })
  } else {
    const completadas = metas.filter(m => (m.montoActual || 0) >= (m.montoObjetivo || 1)).length
    if (completadas > 0) {
      recomendaciones.push({
        icono: '🎉',
        mensaje: `¡Completaste ${completadas} meta${completadas > 1 ? 's' : ''} de ahorro! Sigue estableciendo nuevos objetivos.`,
        color: '#10b981',
      })
    } else {
      const mejorMeta = metas.reduce((best, m) => {
        const pctB = (best.montoActual || 0) / (best.montoObjetivo || 1)
        const pctM = (m.montoActual || 0) / (m.montoObjetivo || 1)
        return pctM > pctB ? m : best
      }, metas[0])
      const avance = Math.round(((mejorMeta.montoActual || 0) / (mejorMeta.montoObjetivo || 1)) * 100)
      recomendaciones.push({
        icono: '🎯',
        mensaje: `Tu meta "${mejorMeta.nombre}" va al ${avance}%. ¡Sigue aportando para alcanzarla!`,
        color: '#8b5cf6',
      })
    }
  }

  return recomendaciones.slice(0, 3)
}

// ── Componentes ───────────────────────────────────────────────────────────────

const TarjetaStat = ({ titulo, valor, subtitulo, icono: Icono, color, tendencia, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }} className="tarjeta-vidrio p-5 relative overflow-hidden"
  >
    <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full pointer-events-none"
      style={{ background: `${color}15`, filter: 'blur(20px)' }} />
    <div className="flex items-start justify-between mb-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
        <Icono size={20} style={{ color }} />
      </div>
      {tendencia !== undefined && (
        <div className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
          style={{ color: tendencia >= 0 ? '#34d399' : '#fb7185', background: tendencia >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)' }}>
          {tendencia >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {Math.abs(tendencia)}%
        </div>
      )}
    </div>
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">{titulo}</p>
      <p className="text-2xl font-display font-bold text-slate-100">{valor}</p>
      {subtitulo && <p className="text-xs text-slate-500 mt-1">{subtitulo}</p>}
    </div>
  </motion.div>
)

// Muestra una imagen de Python o un placeholder si el servicio está apagado
const GraficaPython = ({ endpoint, titulo, altura = 220, timestamp }) => (
  <div style={{ minHeight: altura }}>
    <img
      key={timestamp}
      src={`${endpoint}?t=${timestamp}`}
      alt={titulo}
      className="w-full rounded-lg"
      style={{ minHeight: altura, objectFit: 'contain' }}
      onError={(e) => {
        e.currentTarget.style.display = 'none'
        e.currentTarget.nextSibling.style.display = 'flex'
      }}
    />
    <div
      className="w-full rounded-lg items-center justify-center text-xs text-slate-600"
      style={{
        minHeight: altura,
        background: 'rgba(255,255,255,0.02)',
        border: '1px dashed rgba(255,255,255,0.06)',
        display: 'none',
      }}
    >
      Sin datos para mostrar
    </div>
  </div>
)

const PlaceholderPython = ({ altura = 220 }) => (
  <div
    className="w-full rounded-lg flex flex-col items-center justify-center gap-2 text-xs text-slate-600"
    style={{
      minHeight: altura,
      background: 'rgba(255,255,255,0.02)',
      border: '1px dashed rgba(255,255,255,0.06)',
    }}
  >
    <span>Servicio Python desconectado</span>
    <span className="text-slate-700">Inicia el servidor para ver la gráfica</span>
  </div>
)

// ── Tablero ───────────────────────────────────────────────────────────────────

const Tablero = () => {
  const { usuario }                                                      = usarAutenticacionTienda()
  const { gastos, categorias, cargarGastos, cargarCategorias }           = usarGastosTienda()
  const { metas, cargarMetas, estadisticasXP, cargarEstadisticasXP }     = usarMetasTienda()
  const { comercios, cargarComercios }                                   = usarComercioTienda()

  // Estado de conexión con Python
  const [python, setPython]     = useState({ conectado: false, verificando: true })
  const [timestamp, setTimestamp] = useState(Date.now())

  const verificarPython = useCallback(async () => {
    setPython(p => ({ ...p, verificando: true }))
    try {
      const res = await fetch('/apipy/graficas/estado')
      if (!res.ok) throw new Error()
      setPython({ conectado: true, verificando: false })
      setTimestamp(Date.now())
    } catch {
      setPython({ conectado: false, verificando: false })
    }
  }, [])

  useEffect(() => {
    cargarGastos()
    cargarCategorias()
    cargarMetas()
    cargarEstadisticasXP()
    cargarComercios()
    verificarPython()
  }, [])

  // ── Cálculos reales ─────────────────────────────────────────────────────────
  const hoy      = new Date()
  const mesNum   = hoy.getMonth()
  const anio     = hoy.getFullYear()

  const gastosMes = gastos.filter(g => {
    if (!g.fechaRegistro) return false
    const f = new Date(g.fechaRegistro)
    return f.getMonth() === mesNum && f.getFullYear() === anio
  })

  const totalMes     = gastosMes.reduce((s, g) => s + (g.valor || 0), 0)
  const totalAhorrado = metas.reduce((s, m) => s + (m.montoActual || 0), 0)

  const xp       = estadisticasXP || { xpActual: 0, xpParaSiguienteNivel: 100, nivel: 1, nombreNivel: 'Principiante', rachaDias: 0 }
  const mesActual = nombreMesActual()

  const recomendaciones = generarRecomendaciones(gastosMes, totalMes, metas, gastos)

  return (
    <div className="space-y-6 pb-8">

      {/* ── Encabezado ──────────────────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">
            ¡Hola, {(usuario?.nombresCompletos || usuario?.nombre)?.split(' ')[0] || 'Zenter'}! 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">Aquí está tu panorama financiero de {mesActual}</p>
        </div>

        {/* Nivel XP */}
        <motion.div whileHover={{ scale: 1.02 }}
          className="tarjeta-vidrio px-4 py-3 flex items-center gap-3 min-w-fit"
          style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            {xp.nivel}
          </div>
          <div>
            <p className="text-xs text-slate-500">Nivel actual</p>
            <p className="text-sm font-semibold text-slate-200">{xp.nombreNivel}</p>
            <BarraProgreso porcentaje={Math.round((xp.xpActual / xp.xpParaSiguienteNivel) * 100)}
              altura={4} mostrarPorcentaje={false} className="mt-1 w-32" />
          </div>
          <div className="flex items-center gap-1 text-xs" style={{ color: '#f59e0b' }}>
            <Zap size={12} /><span className="font-bold">{xp.xpActual} XP</span>
          </div>
        </motion.div>
      </motion.div>

      {/* ── Tarjetas de estadísticas reales ─────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <TarjetaStat titulo="Gastos este mes"
          valor={formatearMoneda(totalMes)}
          subtitulo={`${gastosMes.length} registro${gastosMes.length !== 1 ? 's' : ''} en ${mesActual}`}
          icono={Wallet} color="#f43f5e" delay={0.1} />
        <TarjetaStat titulo="Ahorro total"
          valor={formatearMoneda(totalAhorrado)}
          subtitulo={`Racha de ${xp.rachaDias} día${xp.rachaDias !== 1 ? 's' : ''} 🔥`}
          icono={Target} color="#10b981" delay={0.2} />
        <TarjetaStat titulo="Metas activas"
          valor={metas.length}
          subtitulo={metas.length === 0 ? 'Crea tu primera meta' : `${metas.filter(m => (m.montoActual || 0) >= (m.montoObjetivo || 1)).length} completada${metas.filter(m => (m.montoActual || 0) >= (m.montoObjetivo || 1)).length !== 1 ? 's' : ''}`}
          icono={Award} color="#8b5cf6" delay={0.3} />
        <TarjetaStat titulo="Comercios"
          valor={comercios.length}
          subtitulo={`${comercios.filter(c => c.estado === 'ACTIVO').length} activo${comercios.filter(c => c.estado === 'ACTIVO').length !== 1 ? 's' : ''}`}
          icono={Store} color="#06b6d4" delay={0.4} />
      </div>

      {/* ── Estado Python + botón reconectar ────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full"
            style={{ background: python.conectado ? '#10b981' : '#f43f5e' }} />
          <span className="text-xs text-slate-500">
            {python.verificando
              ? 'Verificando servicio Python...'
              : python.conectado
                ? 'Gráficas generadas por Python · matplotlib'
                : 'Servicio Python desconectado — inicia zentPython/servicio_graficas.py'
            }
          </span>
        </div>
        <button onClick={verificarPython} disabled={python.verificando}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
          style={{ color: '#64748b', background: 'rgba(255,255,255,0.04)' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#94a3b8')}
          onMouseLeave={e => (e.currentTarget.style.color = '#64748b')}
        >
          <RefreshCw size={11} className={python.verificando ? 'animate-spin' : ''} />
          Reconectar
        </button>
      </div>

      {/* ── Gráficas principales (Python) ───────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Evolución diaria */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }} className="tarjeta-vidrio p-6 xl:col-span-2">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-200">Evolución diaria de gastos</h2>
            <p className="text-xs text-slate-500 mt-0.5">Generada por Python · matplotlib</p>
          </div>
          {python.conectado
            ? <GraficaPython endpoint="/apipy/graficas/diario" titulo="Evolución diaria" altura={220} timestamp={timestamp} />
            : <PlaceholderPython altura={220} />
          }
        </motion.div>

        {/* Pastel por categoría */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }} className="tarjeta-vidrio p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-200">Por Categoría</h2>
            <p className="text-xs text-slate-500 mt-0.5">Generada por Python · matplotlib</p>
          </div>
          {python.conectado
            ? <GraficaPython endpoint="/apipy/graficas/categoria" titulo="Por Categoría" altura={220} timestamp={timestamp} />
            : <PlaceholderPython altura={220} />
          }
        </motion.div>
      </div>

      {/* ── Recomendaciones + Últimos gastos ─────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Recomendaciones dinámicas */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }} className="tarjeta-vidrio p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(99,102,241,0.2)' }}>
              <Lightbulb size={16} style={{ color: '#a5bbfd' }} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Recomendaciones</h2>
              <p className="text-xs text-slate-500">Basadas en tus gastos reales</p>
            </div>
          </div>
          <div className="space-y-3">
            {recomendaciones.map(({ icono, mensaje, color }, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }} className="flex gap-3 p-3 rounded-xl"
                style={{ background: `${color}08`, border: `1px solid ${color}20` }}>
                <span className="text-xl flex-shrink-0">{icono}</span>
                <p className="text-xs text-slate-400 leading-relaxed">{mensaje}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Últimos gastos */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }} className="tarjeta-vidrio p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Últimos Gastos</h2>
              <p className="text-xs text-slate-500">Actividad reciente</p>
            </div>
            <ArrowUpRight size={16} className="text-slate-600" />
          </div>

          {gastos.length > 0 ? (
            <div className="space-y-3">
              {gastos.slice(0, 5).map((gasto) => (
                <div key={gasto.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                    style={{ background: 'rgba(99,102,241,0.15)' }}>
                    💰
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-300 truncate">{gasto.descripcion}</p>
                    <p className="text-xs text-slate-500">{gasto.categoria?.nombre || 'Sin categoría'}</p>
                  </div>
                  <span className="text-sm font-semibold flex-shrink-0" style={{ color: '#fb7185' }}>
                    -{formatearMoneda(gasto.valor)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <span className="text-3xl mb-2">💸</span>
              <p className="text-sm text-slate-500">Aún no hay gastos registrados</p>
              <p className="text-xs text-slate-600 mt-1">Ve a Gastos para registrar el primero</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Gráficas secundarias (Python) ────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Medio de pago */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }} className="tarjeta-vidrio p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-200">Por Medio de Pago</h2>
            <p className="text-xs text-slate-500 mt-0.5">Generada por Python · matplotlib</p>
          </div>
          {python.conectado
            ? <GraficaPython endpoint="/apipy/graficas/medio-pago" titulo="Por Medio de Pago" altura={200} timestamp={timestamp} />
            : <PlaceholderPython altura={200} />
          }
        </motion.div>

        {/* Top comercios */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }} className="tarjeta-vidrio p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-200">Top 5 Comercios</h2>
            <p className="text-xs text-slate-500 mt-0.5">Generada por Python · matplotlib</p>
          </div>
          {python.conectado
            ? <GraficaPython endpoint="/apipy/graficas/comercios" titulo="Top 5 Comercios" altura={200} timestamp={timestamp} />
            : <PlaceholderPython altura={200} />
          }
        </motion.div>
      </div>

    </div>
  )
}

export default Tablero
