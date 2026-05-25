import { create } from 'zustand'

const CLAVE_METAS = 'zent_metas'
const CLAVE_XP    = 'zent_xp'

const LOGROS_BASE = [
  { id: 1, nombre: '¡Primera meta!',  descripcion: 'Crea tu primera meta de ahorro',      icono: '🎯', desbloqueado: false },
  { id: 2, nombre: 'Ahorrador',       descripcion: 'Llega al 50% de una meta',             icono: '💪', desbloqueado: false },
  { id: 3, nombre: '¡Meta cumplida!', descripcion: 'Completa una meta al 100%',            icono: '🏆', desbloqueado: false },
  { id: 4, nombre: '3 metas activas', descripcion: 'Ten 3 metas al mismo tiempo',          icono: '⭐', desbloqueado: false },
  { id: 5, nombre: 'Constante',       descripcion: 'Ahorra 3 días consecutivos',           icono: '🔥', desbloqueado: false },
]

const NIVELES = [
  { min: 0,    nombre: 'Principiante'       },
  { min: 100,  nombre: 'Iniciado'           },
  { min: 300,  nombre: 'Ahorrador'          },
  { min: 600,  nombre: 'Constante'          },
  { min: 1000, nombre: 'Disciplinado'       },
  { min: 1500, nombre: 'Experto'            },
  { min: 2200, nombre: 'Inversor Consciente'},
  { min: 3000, nombre: 'Maestro Financiero' },
]

function calcularNivel(xp) {
  let nivelIdx = 0
  for (let i = NIVELES.length - 1; i >= 0; i--) {
    if (xp >= NIVELES[i].min) { nivelIdx = i; break }
  }
  const nivel    = NIVELES[nivelIdx]
  const siguiente = nivelIdx < NIVELES.length - 1 ? NIVELES[nivelIdx + 1].min : nivel.min + 500
  return {
    nivel: nivelIdx + 1,
    nombreNivel: nivel.nombre,
    xpActual: xp,
    xpParaSiguienteNivel: siguiente,
  }
}

function leerMetas() {
  try { return JSON.parse(localStorage.getItem(CLAVE_METAS) || '[]') } catch { return [] }
}
function escribirMetas(m) { localStorage.setItem(CLAVE_METAS, JSON.stringify(m)) }

function leerXP() {
  try { return JSON.parse(localStorage.getItem(CLAVE_XP) || 'null') || { xp: 0, rachaDias: 0, ultimoAhorro: null } }
  catch { return { xp: 0, rachaDias: 0, ultimoAhorro: null } }
}
function escribirXP(d) { localStorage.setItem(CLAVE_XP, JSON.stringify(d)) }

function ayer() {
  const d = new Date(); d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
}

function calcularLogros(metas, xpDatos) {
  return LOGROS_BASE.map((l, i) => ({
    ...l,
    desbloqueado: [
      metas.length >= 1,
      metas.some(m => m.montoObjetivo > 0 && (m.montoActual / m.montoObjetivo) >= 0.5),
      metas.some(m => m.montoObjetivo > 0 && m.montoActual >= m.montoObjetivo),
      metas.length >= 3,
      xpDatos.rachaDias >= 3,
    ][i],
  }))
}

function estadisticasDesde(xpDatos) {
  return { ...calcularNivel(xpDatos.xp), rachaDias: xpDatos.rachaDias }
}

const usarMetasTienda = create((set, get) => {
  const metasIni = leerMetas()
  const xpIni    = leerXP()
  return {
    metas: metasIni,
    logros: calcularLogros(metasIni, xpIni),
    estadisticasXP: estadisticasDesde(xpIni),
    cargando: false,

    cargarMetas: async () => {
      const metas = leerMetas()
      const xp    = leerXP()
      set({ metas, logros: calcularLogros(metas, xp), estadisticasXP: estadisticasDesde(xp) })
    },

    cargarLogros: async () => {
      const metas = get().metas
      const xp    = leerXP()
      set({ logros: calcularLogros(metas, xp) })
    },

    cargarEstadisticasXP: async () => {
      const xp = leerXP()
      set({ estadisticasXP: estadisticasDesde(xp) })
    },

    crearMeta: async (datos) => {
      const nueva = { ...datos, id: Date.now() }
      const metas = [...get().metas, nueva]
      escribirMetas(metas)
      const xp = leerXP()
      xp.xp += 50
      escribirXP(xp)
      set({ metas, logros: calcularLogros(metas, xp), estadisticasXP: estadisticasDesde(xp) })
    },

    actualizarMeta: async (id, datos) => {
      const metas = get().metas.map(m => m.id === id ? { ...m, ...datos } : m)
      escribirMetas(metas)
      const xp = leerXP()
      set({ metas, logros: calcularLogros(metas, xp) })
    },

    eliminarMeta: async (id) => {
      const metas = get().metas.filter(m => m.id !== id)
      escribirMetas(metas)
      set({ metas })
    },

    agregarAhorro: async (id, monto) => {
      const metas = get().metas.map(m =>
        m.id === id ? { ...m, montoActual: (m.montoActual || 0) + monto } : m
      )
      escribirMetas(metas)
      const xp = leerXP()
      xp.xp += Math.max(1, Math.round(monto / 1000))
      const hoy = new Date().toISOString().split('T')[0]
      if (xp.ultimoAhorro === hoy) {
        // ya ahorró hoy — no incrementar racha
      } else if (xp.ultimoAhorro === ayer()) {
        xp.rachaDias = (xp.rachaDias || 0) + 1
      } else {
        xp.rachaDias = 1
      }
      xp.ultimoAhorro = hoy
      escribirXP(xp)
      set({ metas, logros: calcularLogros(metas, xp), estadisticasXP: estadisticasDesde(xp) })
    },
  }
})

export default usarMetasTienda
