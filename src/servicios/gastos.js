import api from './api'

const servicioGastos = {

  obtenerTodos: async (filtros = {}) => {
    const respuesta = await api.get('/gastos', { params: filtros })
    return respuesta.data
  },

  obtenerPorId: async (id) => {
    const respuesta = await api.get(`/gastos/${id}`)
    return respuesta.data
  },

  crear: async (gasto) => {
    const respuesta = await api.post('/gastos', gasto)
    return respuesta.data
  },

  actualizar: async (id, gasto) => {
    const respuesta = await api.put(`/gastos/${id}`, gasto)
    return respuesta.data
  },

  eliminar: async (id) => {
    await api.delete(`/gastos/${id}`)
  },

  obtenerCategorias: async () => {
    const respuesta = await api.get('/categorias')
    return respuesta.data
  },

  obtenerResumen: async () => {
    const respuesta = await api.get('/gastos/porCategoria')
    return respuesta.data
  },
}

export default servicioGastos
