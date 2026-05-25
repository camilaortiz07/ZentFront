import api from './api'

const servicioAutenticacion = {

  registrar: async (datos) => {
    const respuesta = await api.post('/usuarios', datos)
    return respuesta.data
  },

  iniciarSesion: async (credenciales) => {
    const respuesta = await api.post('/usuarios/login', credenciales)
    const usuario = respuesta.data
    localStorage.setItem('zent_token', 'authenticated')
    localStorage.setItem('zent_usuario', JSON.stringify(usuario))
    return usuario
  },

  cerrarSesion: () => {
    localStorage.removeItem('zent_token')
    localStorage.removeItem('zent_usuario')
  },

  obtenerPerfil: async () => {
    const datos = localStorage.getItem('zent_usuario')
    return datos ? JSON.parse(datos) : null
  },

  actualizarPerfil: async (datos) => {
    return datos
  },

  // Llama a PUT /apizent/v1/usuarios/{id} con los campos requeridos por el backend
  actualizarEnBackend: async (id, datos) => {
    const respuesta = await api.put(`/usuarios/${id}`, datos)
    return respuesta.data
  },

  tieneToken: () => !!localStorage.getItem('zent_token'),

  obtenerUsuarioLocal: () => {
    try {
      const datos = localStorage.getItem('zent_usuario')
      return datos ? JSON.parse(datos) : null
    } catch { return null }
  },
}

export default servicioAutenticacion
