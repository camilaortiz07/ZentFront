import { Navigate, Outlet } from 'react-router-dom'
import usarAutenticacionTienda from '../tienda/autenticacionTienda'

const RutasProtegidas = () => {
  const { token } = usarAutenticacionTienda()
  if (!token || token === 'sin-auth') return <Navigate to="/iniciar-sesion" replace />
  return <Outlet />
}

export default RutasProtegidas
