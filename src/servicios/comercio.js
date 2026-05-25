import api from './api'

const servicioComercio = {

  obtenerTodos: async () => {
    const respuesta = await api.get('/comercios')
    return respuesta.data
  },

  obtenerPorId: async (id) => {
    const respuesta = await api.get(`/comercios/${id}`)
    return respuesta.data
  },

  crear: async (comercio) => {
    const respuesta = await api.post('/comercios', comercio)
    return respuesta.data
  },

  actualizar: async (id, comercio) => {
    const respuesta = await api.put(`/comercios/${id}`, comercio)
    return respuesta.data
  },

  eliminar: async (id) => {
    await api.delete(`/comercios/${id}`)
  },
}

export default servicioComercio
