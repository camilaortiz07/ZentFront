import { create } from 'zustand'
import servicioAutenticacion from '../servicios/autenticacion'

function calcularEdad(fechaNacimiento) {
  if (!fechaNacimiento) return 18
  const hoy = new Date()
  const nac = new Date(fechaNacimiento)
  let edad = hoy.getFullYear() - nac.getFullYear()
  const m = hoy.getMonth() - nac.getMonth()
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--
  return Math.max(0, edad)
}

function enriquecerUsuario(u) {
  if (!u) return u
  return {
    ...u,
    nombresCompletos: u.nombres || u.nombresCompletos || '',
    nombre: u.nombres || u.nombre || '',
  }
}

const usarAutenticacionTienda = create((set, get) => ({
  usuario: (() => {
    try {
      const d = localStorage.getItem('zent_usuario')
      return d ? JSON.parse(d) : null
    } catch { return null }
  })(),
  token: localStorage.getItem('zent_token'),
  cargando: false,

  iniciarSesion: async ({ correo, contrasena }) => {
    set({ cargando: true })
    try {
      const usuario = await servicioAutenticacion.iniciarSesion({ correo, contrasena })
      // La foto se guarda en su propia clave (sobrevive al logout)
      const fotoGuardada = localStorage.getItem(`zent_foto_${usuario.correo}`)
      if (fotoGuardada) usuario.foto = fotoGuardada
      const enriquecido = enriquecerUsuario(usuario)
      localStorage.setItem('zent_token', 'authenticated')
      localStorage.setItem('zent_usuario', JSON.stringify(enriquecido))
      set({ usuario: enriquecido, token: 'authenticated', cargando: false })
      return enriquecido
    } catch (err) {
      set({ cargando: false })
      throw err
    }
  },

  registrar: async (datos) => {
    set({ cargando: true })
    try {
      const payload = {
        nombres: datos.nombresCompletos || datos.nombres || '',
        correo: datos.correo,
        contrasena: datos.contrasena,
        documento: datos.documento,
        tipoDocumento: datos.tipoDocumento || 'Cedula',
        telefono: datos.telefono || '0000000000',
        edad: calcularEdad(datos.fechaNacimiento),
        fechaNacimiento: datos.fechaNacimiento || new Date().toISOString().split('T')[0],
        fechaRegistro: new Date().toISOString().split('T')[0],
        estado: 'Activo',
      }
      await servicioAutenticacion.registrar(payload)
      set({ cargando: false })
    } catch (err) {
      set({ cargando: false })
      throw err
    }
  },

  cerrarSesion: () => {
    servicioAutenticacion.cerrarSesion()
    set({ usuario: null, token: null })
  },

  actualizarUsuario: (datosActualizados) => {
    const usuarioActualizado = enriquecerUsuario({ ...get().usuario, ...datosActualizados })
    localStorage.setItem('zent_usuario', JSON.stringify(usuarioActualizado))
    // Persiste la foto en su propia clave para que sobreviva al cerrar sesión
    if (usuarioActualizado.correo) {
      if (usuarioActualizado.foto) {
        localStorage.setItem(`zent_foto_${usuarioActualizado.correo}`, usuarioActualizado.foto)
      } else {
        localStorage.removeItem(`zent_foto_${usuarioActualizado.correo}`)
      }
    }
    set({ usuario: usuarioActualizado })
  },
}))

export default usarAutenticacionTienda
