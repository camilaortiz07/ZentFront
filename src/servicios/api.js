import axios from 'axios'

// En desarrollo: URL relativa → Vite la proxifica a http://localhost:8080 sin CORS
// En producción: reemplaza VITE_API_URL por la URL completa del servidor
const URL_BASE = import.meta.env.VITE_API_URL || '/apizent/v1'

// Instancia de Axios configurada para Zent
const api = axios.create({
  baseURL: URL_BASE,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor de petición: adjunta el token de autenticación automáticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('zent_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor de respuesta: no redirige al login mientras el backend de auth no esté listo.
// Cuando implementes JWT en el backend, descomenta el bloque de redirección.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    // if (error.response?.status === 401) {
    //   localStorage.removeItem('zent_token')
    //   localStorage.removeItem('zent_usuario')
    //   window.location.href = '/iniciar-sesion'
    // }
    return Promise.reject(error)
  }
)

export default api
