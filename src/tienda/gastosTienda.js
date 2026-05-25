import { create } from 'zustand'
import servicioGastos from '../servicios/gastos'
import servicioMediosPago from '../servicios/mediosPago'

function obtenerUsuarioId() {
  try {
    const u = JSON.parse(localStorage.getItem('zent_usuario') || '{}')
    return u.id || null
  } catch { return null }
}

function transformarParaBackend(datos) {
  const payload = {
    descripcion: datos.descripcion,
    valor: parseFloat(datos.valor),
    fechaRegistro: datos.fechaRegistro,
    establecimiento: datos.establecimiento || null,
    notas: datos.notas || null,
  }
  if (datos.categoriaId) payload.categoria = { id: parseInt(datos.categoriaId) }
  if (datos.comercioId)  payload.comercio  = { id: parseInt(datos.comercioId) }
  if (datos.medioPagoId) payload.medioPago  = { id: parseInt(datos.medioPagoId) }
  const usuarioId = obtenerUsuarioId()
  if (usuarioId)         payload.usuario   = { id: usuarioId }
  return payload
}

const usarGastosTienda = create((set) => ({
  gastos: [],
  categorias: [],
  mediosPago: [],
  cargando: true,

  cargarGastos: async () => {
    set({ cargando: true })
    try {
      const datos = await servicioGastos.obtenerTodos()
      const ordenados = Array.isArray(datos) ? [...datos].sort((a, b) => b.id - a.id) : []
      set({ gastos: ordenados, cargando: false })
    } catch {
      set({ gastos: [], cargando: false })
    }
  },

  cargarCategorias: async () => {
    try {
      const datos = await servicioGastos.obtenerCategorias()
      set({ categorias: Array.isArray(datos) ? datos : [] })
    } catch {
      set({ categorias: [] })
    }
  },

  cargarMediosPago: async () => {
    try {
      const datos = await servicioMediosPago.obtenerTodos()
      set({ mediosPago: Array.isArray(datos) ? datos : [] })
    } catch {
      set({ mediosPago: [] })
    }
  },

  crearGasto: async (datos) => {
    const payload = transformarParaBackend(datos)
    const nuevo = await servicioGastos.crear(payload)
    set((state) => ({ gastos: [nuevo, ...state.gastos] }))
    return nuevo
  },

  actualizarGasto: async (id, datos) => {
    const payload = transformarParaBackend(datos)
    const actualizado = await servicioGastos.actualizar(id, payload)
    set((state) => ({
      gastos: state.gastos.map(g => g.id === id ? actualizado : g),
    }))
    return actualizado
  },

  eliminarGasto: async (id) => {
    await servicioGastos.eliminar(id)
    set((state) => ({ gastos: state.gastos.filter(g => g.id !== id) }))
  },
}))

export default usarGastosTienda
