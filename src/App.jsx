import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import RutasProtegidas from './rutas/RutasProtegidas'
import LayoutPrincipal from './componentes/comunes/LayoutPrincipal'

// Páginas de la aplicación
import IniciarSesion  from './paginas/IniciarSesion'
import Registro       from './paginas/Registro'
import Tablero        from './paginas/Tablero'
import Gastos         from './paginas/Gastos'
import Metas          from './paginas/Metas'
import Comercio       from './paginas/Comercio'
import Categorias     from './paginas/Categorias'
import Graficas        from './paginas/Graficas'
import Configuracion  from './paginas/Configuracion'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas (sin sesión requerida) */}
        <Route path="/iniciar-sesion" element={<IniciarSesion />} />
        <Route path="/registro"       element={<Registro />} />

        {/* Rutas protegidas (requieren sesión activa) */}
        <Route element={<RutasProtegidas />}>
          <Route element={<LayoutPrincipal />}>
            <Route path="/tablero"       element={<Tablero />} />
            <Route path="/gastos"        element={<Gastos />} />
            <Route path="/metas"         element={<Metas />} />
            <Route path="/categorias"    element={<Categorias />} />
            <Route path="/comercio"      element={<Comercio />} />
            <Route path="/graficas"      element={<Graficas />} />
            <Route path="/configuracion" element={<Configuracion />} />
          </Route>
        </Route>

        {/* Redirección raíz */}
        <Route path="/" element={<Navigate to="/tablero" replace />} />
        <Route path="*" element={<Navigate to="/tablero" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
