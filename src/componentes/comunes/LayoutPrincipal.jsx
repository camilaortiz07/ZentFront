import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Receipt, Target, Store, Settings, LogOut, Menu, X, Tag, BarChart2,
} from 'lucide-react'
import { useState } from 'react'
import usarAutenticacionTienda from '../../tienda/autenticacionTienda'
import LogoZent from './LogoZent'

const NAVS = [
  { ruta: '/tablero',       etiqueta: 'Tablero',       Icono: LayoutDashboard },
  { ruta: '/gastos',        etiqueta: 'Gastos',         Icono: Receipt         },
  { ruta: '/metas',         etiqueta: 'Metas',          Icono: Target          },
  { ruta: '/categorias',    etiqueta: 'Categorías',     Icono: Tag             },
  { ruta: '/comercio',      etiqueta: 'Comercios',      Icono: Store           },
  { ruta: '/graficas',      etiqueta: 'Gráficas',       Icono: BarChart2       },
  { ruta: '/configuracion', etiqueta: 'Configuración',  Icono: Settings        },
]

const EnlaceNav = ({ ruta, etiqueta, Icono, alHacer }) => (
  <NavLink
    to={ruta}
    onClick={alHacer}
    className={({ isActive }) =>
      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
        isActive ? 'text-slate-100' : 'text-slate-500 hover:text-slate-300'
      }`
    }
    style={({ isActive }) => ({
      background: isActive ? 'rgba(99,102,241,0.15)' : 'transparent',
      border:     isActive ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
    })}
  >
    <Icono size={17} />
    {etiqueta}
  </NavLink>
)

const ContenidoSidebar = ({ alCerrar }) => {
  const { usuario, cerrarSesion } = usarAutenticacionTienda()
  const navegar = useNavigate()

  const manejarLogout = () => {
    cerrarSesion()
    navegar('/iniciar-sesion', { replace: true })
  }

  const nombre = usuario?.nombresCompletos || usuario?.nombre || 'Usuario'

  return (
    <div className="flex flex-col h-full">
      <div className="p-5 mb-2">
        <LogoZent tamano="md" />
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAVS.map(({ ruta, etiqueta, Icono }) => (
          <EnlaceNav key={ruta} ruta={ruta} etiqueta={etiqueta} Icono={Icono} alHacer={alCerrar} />
        ))}
      </nav>

      <div className="p-3 mt-auto">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 text-white overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            {usuario?.foto
              ? <img src={usuario.foto} alt="avatar" className="w-full h-full object-cover" />
              : nombre.charAt(0).toUpperCase()
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-300 truncate">{nombre.split(' ')[0]}</p>
            <p className="text-xs text-slate-600 truncate">{usuario?.correo || ''}</p>
          </div>
        </div>

        <button
          onClick={manejarLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all"
          style={{ color: '#f43f5e' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(244,63,94,0.1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <LogOut size={15} />
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}

const LayoutPrincipal = () => {
  const [menuAbierto, setMenuAbierto] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0d0d1a' }}>

      {/* Sidebar — escritorio */}
      <aside
        className="hidden lg:flex flex-col w-60 flex-shrink-0 border-r"
        style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <ContenidoSidebar alCerrar={() => {}} />
      </aside>

      {/* Overlay móvil */}
      {menuAbierto && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setMenuAbierto(false)}
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
        />
      )}

      {/* Sidebar — móvil */}
      <motion.aside
        initial={false}
        animate={{ x: menuAbierto ? 0 : -280 }}
        transition={{ type: 'spring', stiffness: 280, damping: 30 }}
        className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden border-r"
        style={{ background: '#0d0d1a', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <button
          onClick={() => setMenuAbierto(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg"
          style={{ color: '#64748b' }}
        >
          <X size={18} />
        </button>
        <ContenidoSidebar alCerrar={() => setMenuAbierto(false)} />
      </motion.aside>

      {/* Área principal */}
      <main className="flex-1 overflow-y-auto">
        {/* Barra superior — sólo móvil */}
        <div
          className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3 lg:hidden border-b"
          style={{
            background:     'rgba(13,13,26,0.92)',
            backdropFilter: 'blur(20px)',
            borderColor:    'rgba(255,255,255,0.06)',
          }}
        >
          <button
            onClick={() => setMenuAbierto(true)}
            className="p-2 rounded-lg"
            style={{ color: '#64748b' }}
          >
            <Menu size={20} />
          </button>
          <LogoZent tamano="sm" />
        </div>

        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default LayoutPrincipal
