import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Activity, RefreshCw, Terminal,
  CheckCircle, XCircle, Tag, CreditCard, TrendingUp, Store,
} from 'lucide-react'

// Cada gráfica que genera Python tiene su propio endpoint
const GRAFICAS = [
  { id: 'categoria',  titulo: 'Gastos por categoría',     endpoint: '/apipy/graficas/categoria',  Icono: Tag,        color: '#6366f1' },
  { id: 'medio-pago', titulo: 'Gastos por medio de pago', endpoint: '/apipy/graficas/medio-pago', Icono: CreditCard, color: '#06b6d4' },
  { id: 'diario',     titulo: 'Evolución diaria',          endpoint: '/apipy/graficas/diario',     Icono: TrendingUp, color: '#10b981' },
  { id: 'comercios',  titulo: 'Top 5 comercios',           endpoint: '/apipy/graficas/comercios',  Icono: Store,      color: '#f59e0b' },
]

const Graficas = () => {
  const [estado, setEstado] = useState({ verificando: true, conectado: false, totalGastos: 0 })
  // timestamp se actualiza cada vez que se reconecta, forzando que los <img> se recarguen
  const [timestamp, setTimestamp] = useState(Date.now())

  const verificarConexion = useCallback(async () => {
    setEstado(e => ({ ...e, verificando: true }))
    try {
      const res = await fetch('/apipy/graficas/estado')
      if (!res.ok) throw new Error()
      const datos = await res.json()
      setEstado({ verificando: false, conectado: true, totalGastos: datos.totalGastos })
      setTimestamp(Date.now())
    } catch {
      setEstado({ verificando: false, conectado: false, totalGastos: 0 })
    }
  }, [])

  useEffect(() => { verificarConexion() }, [verificarConexion])

  return (
    <div className="space-y-6 pb-8">

      {/* ── Encabezado ────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">Gráficas</h1>
          <p className="text-slate-500 text-sm mt-1">Generadas por el servicio Python con matplotlib</p>
        </div>
        <button
          onClick={verificarConexion}
          disabled={estado.verificando}
          className="btn-primario flex items-center gap-2 self-start"
        >
          <RefreshCw size={14} className={estado.verificando ? 'animate-spin' : ''} />
          {estado.verificando ? 'Verificando...' : 'Reconectar'}
        </button>
      </div>

      {/* ── Estado de servicios ───────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="tarjeta-vidrio p-5">
        <div className="flex items-center gap-2 mb-4">
          <Activity size={15} style={{ color: '#6366f1' }} />
          <h2 className="text-sm font-semibold text-slate-200">Estado de servicios</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Spring Boot — siempre activo si el frontend cargó */}
          <div className="flex items-center gap-3 rounded-xl p-3"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <CheckCircle size={16} style={{ color: '#10b981' }} />
            <div>
              <p className="text-xs font-semibold text-slate-300">Spring Boot</p>
              <p className="text-xs text-slate-500">localhost:8081 · Activo · expone /graficas/datos</p>
            </div>
          </div>

          {/* Python — depende de si el usuario lo arrancó */}
          <div className="flex items-center gap-3 rounded-xl p-3"
            style={{
              background: estado.conectado ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)',
              border: `1px solid ${estado.conectado ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}`,
            }}>
            {estado.conectado
              ? <CheckCircle size={16} style={{ color: '#10b981' }} />
              : <XCircle     size={16} style={{ color: '#f43f5e' }} />
            }
            <div>
              <p className="text-xs font-semibold text-slate-300">Servicio Python (Flask)</p>
              <p className="text-xs text-slate-500">
                {estado.verificando
                  ? 'Verificando...'
                  : estado.conectado
                    ? `localhost:5000 · Activo · ${estado.totalGastos} gastos cargados`
                    : 'localhost:5000 · Desconectado'
                }
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Instrucciones cuando Python está apagado ──────────────────────── */}
      {!estado.verificando && !estado.conectado && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="tarjeta-vidrio p-5"
          style={{ border: '1px solid rgba(245,158,11,0.25)' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Terminal size={15} style={{ color: '#f59e0b' }} />
            <h3 className="text-sm font-semibold" style={{ color: '#f59e0b' }}>
              Cómo iniciar el servicio Python
            </h3>
          </div>
          <ol className="space-y-2 text-xs text-slate-400 list-decimal list-inside">
            <li>Abre una terminal y navega a la carpeta
              <code className="ml-1 text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">zentPython/</code>
            </li>
            <li>Instala las dependencias:
              <code className="ml-1 text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">pip install -r requirements.txt</code>
            </li>
            <li>Arranca el servidor:
              <code className="ml-1 text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">python servicio_graficas.py</code>
            </li>
            <li>Haz clic en <strong className="text-slate-300">Reconectar</strong> cuando el servidor esté corriendo.</li>
          </ol>
        </motion.div>
      )}

      {/* ── Cuadrícula de gráficas ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {GRAFICAS.map(({ id, titulo, endpoint, Icono, color }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="tarjeta-vidrio p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <Icono size={15} style={{ color }} />
              <h2 className="text-sm font-semibold text-slate-200">{titulo}</h2>
            </div>

            {/* Imagen generada por Python */}
            {estado.conectado && (
              <img
                key={timestamp}
                src={`${endpoint}?t=${timestamp}`}
                alt={titulo}
                className="w-full rounded-lg"
                style={{ minHeight: 220, objectFit: 'contain' }}
              />
            )}

            {/* Placeholder cuando Python está apagado */}
            {!estado.conectado && (
              <div
                className="flex items-center justify-center rounded-lg text-xs text-slate-600"
                style={{
                  minHeight: 220,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px dashed rgba(255,255,255,0.06)',
                }}
              >
                Esperando servicio Python...
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default Graficas
