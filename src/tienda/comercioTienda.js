import { create } from 'zustand'
import servicioComercio from '../servicios/comercio'

function mapearCiudad(texto) {
  if (!texto) return 'Medellin'
  const t = texto.toLowerCase().trim()
  if (t.includes('medell')) return 'Medellin'
  if (t.includes('bogot'))  return 'Bogota'
  if (t.includes('bucara')) return 'Bucaramanga'
  if (t.includes('floren')) return 'Florencia'
  if (t.includes('cali'))   return 'Cali'
  if (t.includes('barran')) return 'Barranquilla'
  if (t.includes('choc'))   return 'Choco'
  return 'Medellin'
}

function desdeBackend(c) {
  return { ...c, estado: c.estado === 'Activo' ? 'ACTIVO' : 'INACTIVO' }
}

function paraBackend(datos) {
  const nit =
    datos.nit && datos.nit.replace(/\D/g, '').length >= 6
      ? datos.nit
      : `NIT${Date.now()}`
  const payload = {
    nombre:        datos.nombre,
    nit,
    actividad:     datos.actividad  || 'Sin actividad',
    contacto:      datos.contacto   || 'Sin contacto',
    direccion:     datos.direccion  || 'Sin dirección',
    ciudad:        datos.ciudad     || 'Medellin',
    estado:        datos.estado === 'ACTIVO' ? 'Activo' : 'Inactivo',
    fechaRegistro: datos.fechaRegistro || new Date().toISOString().split('T')[0],
  }
  if (datos.regimenTributario) payload.regimenTributario = datos.regimenTributario
  return payload
}

const usarComercioTienda = create((set) => ({
  comercios: [],
  cargando: false,

  cargarComercios: async () => {
    set({ cargando: true })
    try {
      const datos = await servicioComercio.obtenerTodos()
      set({
        comercios: (Array.isArray(datos) ? datos : []).map(desdeBackend),
        cargando: false,
      })
    } catch {
      set({ comercios: [], cargando: false })
    }
  },

  crearComercio: async (datos) => {
    const payload = paraBackend(datos)
    const nuevo = await servicioComercio.crear(payload)
    set((state) => ({ comercios: [desdeBackend(nuevo), ...state.comercios] }))
    return nuevo
  },

  actualizarComercio: async (id, datos) => {
    const payload = paraBackend(datos)
    const actualizado = await servicioComercio.actualizar(id, payload)
    set((state) => ({
      comercios: state.comercios.map(c => c.id === id ? desdeBackend(actualizado) : c),
    }))
    return actualizado
  },

  eliminarComercio: async (id) => {
    await servicioComercio.eliminar(id)
    set((state) => ({ comercios: state.comercios.filter(c => c.id !== id) }))
  },
}))

export default usarComercioTienda
