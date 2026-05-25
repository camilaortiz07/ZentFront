import api from './api'

const servicioMetas = {

  obtenerTodas: async () => {
    const respuesta = await api.get('/metas')
    return respuesta.data
  },

  obtenerPorId: async (id) => {
    const respuesta = await api.get(`/metas/${id}`)
    return respuesta.data
  },

  crear: async (meta) => {
    const respuesta = await api.post('/metas', meta)
    return respuesta.data
  },

  actualizar: async (id, meta) => {
    const respuesta = await api.put(`/metas/${id}`, meta)
    return respuesta.data
  },

  eliminar: async (id) => {
    await api.delete(`/metas/${id}`)
  },

  agregarAhorro: async (id, monto) => {
    const respuesta = await api.patch(`/metas/${id}/ahorrar`, { monto })
    return respuesta.data
  },

  obtenerLogros: async () => {
    const respuesta = await api.get('/logros')
    return respuesta.data
  },

  obtenerEstadisticasXP: async () => {
    const respuesta = await api.get('/gamificacion/estadisticas')
    return respuesta.data
  },
}

export default servicioMetas
