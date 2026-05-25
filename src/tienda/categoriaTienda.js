import { create } from 'zustand'
import servicioCategoria from '../servicios/categorias'

function paraBackend(datos) {
  const hoy = new Date().toISOString().split('T')[0]
  const payload = {
    nombre:            datos.nombre,
    descripcion:       datos.descripcion  || '',
    responsable:       datos.responsable  || 'Administrador',
    justificacion:     datos.justificacion || '',
    fechaCreacion:     datos.fechaCreacion || hoy,
    fechaModificacion: hoy,
    codigo:            datos.codigo ? parseInt(datos.codigo) : Math.floor(Math.random() * 9000) + 1000,
    estado:            datos.estado || 'Activo',
  }
  if (datos.emoji) payload.emoji = datos.emoji
  return payload
}

const usarCategoriaTienda = create((set) => ({
  categorias: [],
  cargando: false,

  cargarCategorias: async () => {
    set({ cargando: true })
    try {
      const datos = await servicioCategoria.obtenerTodos()
      set({ categorias: Array.isArray(datos) ? datos : [], cargando: false })
    } catch {
      set({ categorias: [], cargando: false })
    }
  },

  crearCategoria: async (datos) => {
    const payload = paraBackend(datos)
    const nueva = await servicioCategoria.crear(payload)
    set((state) => ({ categorias: [nueva, ...state.categorias] }))
    return nueva
  },

  actualizarCategoria: async (id, datos) => {
    const payload = paraBackend(datos)
    const actualizada = await servicioCategoria.actualizar(id, payload)
    set((state) => ({
      categorias: state.categorias.map(c => c.id === id ? actualizada : c),
    }))
    return actualizada
  },

  eliminarCategoria: async (id) => {
    await servicioCategoria.eliminar(id)
    set((state) => ({ categorias: state.categorias.filter(c => c.id !== id) }))
  },
}))

export default usarCategoriaTienda
