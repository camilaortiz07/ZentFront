import api from './api'

const servicioCategoria = {

  obtenerTodos: async () => {
    const respuesta = await api.get('/categorias')
    return respuesta.data
  },

  obtenerPorId: async (id) => {
    const respuesta = await api.get(`/categorias/${id}`)
    return respuesta.data
  },

  crear: async (datos) => {
    const respuesta = await api.post('/categorias', datos)
    return respuesta.data
  },

  actualizar: async (id, datos) => {
    const respuesta = await api.put(`/categorias/${id}`, datos)
    return respuesta.data
  },

  eliminar: async (id) => {
    await api.delete(`/categorias/${id}`)
  },
}

export default servicioCategoria
