import api from './api'

const servicioMediosPago = {

  obtenerTodos: async () => {
    const respuesta = await api.get('/medioDePago')
    return respuesta.data
  },

  obtenerPorId: async (id) => {
    const respuesta = await api.get(`/medioDePago/${id}`)
    return respuesta.data
  },

  crear: async (datos) => {
    const respuesta = await api.post('/medioDePago', datos)
    return respuesta.data
  },

  actualizar: async (id, datos) => {
    const respuesta = await api.put(`/medioDePago/${id}`, datos)
    return respuesta.data
  },

  eliminar: async (id) => {
    await api.delete(`/medioDePago/${id}`)
  },
}

export default servicioMediosPago
