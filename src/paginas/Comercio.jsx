import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Search, Store, MapPin, Pencil,
  Trash2, Hash, Briefcase, Phone, Calendar, Building2
} from 'lucide-react'
import toast from 'react-hot-toast'
import usarComercioTienda from '../tienda/comercioTienda'
import Modal     from '../componentes/comunes/Modal'
import EstadoVacio from '../componentes/comunes/EstadoVacio'

const CIUDADES = ['Medellin', 'Bogota', 'Cali', 'Barranquilla', 'Bucaramanga', 'Florencia', 'Chocó']
const REGIMENES = ['Regimen_ordinario', 'Regimen_simple', 'Regimen_Especial']

const hoyISO = () => new Date().toISOString().split('T')[0]

const formularioVacio = {
  nombre:             '',
  nit:                '',
  actividad:          '',
  contacto:           '',
  direccion:          '',
  ciudad:             'Medellin',
  fechaRegistro:      hoyISO(),
  estado:             'ACTIVO',
  regimenTributario:  '',
}

// Tarjeta de comercio usando solo los campos del esquema real
const TarjetaComercio = ({ comercio, onSeleccionar, onEditar, onEliminar }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.95 }}
    whileHover={{ y: -3 }}
    className="tarjeta-vidrio p-5 cursor-pointer group"
    onClick={() => onSeleccionar(comercio)}
  >
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(99,102,241,0.15)' }}>
          <Store size={20} style={{ color: 'var(--acento)' }} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200">{comercio.nombre}</h3>
          {comercio.actividad && (
            <span className="text-xs px-2 py-0.5 rounded-full mt-0.5 inline-block"
              style={{ background: 'rgba(6,182,212,0.1)', color: '#22d3ee' }}>
              {comercio.actividad}
            </span>
          )}
        </div>
      </div>

      {/* Estado */}
      <div className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0"
        style={{
          background: comercio.estado === 'ACTIVO' ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
          color:      comercio.estado === 'ACTIVO' ? '#34d399' : '#94a3b8',
        }}>
        <div className="w-1.5 h-1.5 rounded-full"
          style={{ background: comercio.estado === 'ACTIVO' ? '#34d399' : '#94a3b8' }} />
        {comercio.estado === 'ACTIVO' ? 'Activo' : 'Inactivo'}
      </div>
    </div>

    <div className="space-y-1.5 mb-4">
      {comercio.nit && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Hash size={11} /> NIT: {comercio.nit}
        </div>
      )}
      {comercio.ciudad && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <MapPin size={11} /> {comercio.ciudad}
        </div>
      )}
    </div>

    {/* Acciones hover */}
    <div className="flex gap-2 pt-3 border-t border-white/[0.05] opacity-0 group-hover:opacity-100 transition-opacity"
      onClick={(e) => e.stopPropagation()}>
      <button onClick={() => onEditar(comercio)}
        className="flex-1 py-1.5 rounded-lg text-xs font-medium"
        style={{ color: 'var(--acento)', background: 'rgba(99,102,241,0.1)' }}>
        <Pencil size={12} className="inline mr-1" /> Editar
      </button>
      <button onClick={() => onEliminar(comercio.id)}
        className="flex-1 py-1.5 rounded-lg text-xs font-medium"
        style={{ color: '#f43f5e', background: 'rgba(244,63,94,0.1)' }}>
        <Trash2 size={12} className="inline mr-1" /> Eliminar
      </button>
    </div>
  </motion.div>
)

const Comercio = () => {
  const { comercios, cargando, cargarComercios, crearComercio, actualizarComercio, eliminarComercio } = usarComercioTienda()
  const [modalAbierto,     setModalAbierto]     = useState(false)
  const [comercioEditando, setComercioEditando] = useState(null)
  const [comercioDetalle,  setComercioDetalle]  = useState(null)
  const [formulario,       setFormulario]       = useState(formularioVacio)
  const [busqueda,         setBusqueda]         = useState('')

  useEffect(() => { cargarComercios() }, [])

  const comerciosFiltrados = comercios.filter((c) =>
    c.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.actividad?.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.ciudad?.toLowerCase().includes(busqueda.toLowerCase())
  )

  const abrirModalCrear = () => {
    setComercioEditando(null)
    setFormulario(formularioVacio)
    setModalAbierto(true)
  }

  const abrirModalEditar = (comercio) => {
    setComercioEditando(comercio)
    setFormulario({
      nombre:            comercio.nombre            || '',
      nit:               comercio.nit               || '',
      actividad:         comercio.actividad         || '',
      contacto:          comercio.contacto          || '',
      direccion:         comercio.direccion         || '',
      ciudad:            comercio.ciudad            || 'Medellin',
      fechaRegistro:     comercio.fechaRegistro     || hoyISO(),
      estado:            comercio.estado            || 'ACTIVO',
      regimenTributario: comercio.regimenTributario || '',
    })
    setModalAbierto(true)
  }

  const manejarCambio = (e) => {
    setFormulario((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const manejarGuardar = async (e) => {
    e.preventDefault()
    if (!formulario.nombre) { toast.error('El nombre es obligatorio'); return }
    try {
      if (comercioEditando) {
        await actualizarComercio(comercioEditando.id, formulario)
        toast.success('Comercio actualizado')
      } else {
        await crearComercio(formulario)
        toast.success('Comercio registrado')
      }
      setModalAbierto(false)
    } catch {
      toast.error('Error al guardar el comercio')
    }
  }

  const manejarEliminar = async (id) => {
    try {
      await eliminarComercio(id)
      toast.success('Comercio eliminado')
      if (comercioDetalle?.id === id) setComercioDetalle(null)
    } catch {
      toast.error('No se pudo eliminar el comercio')
    }
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">Comercios</h1>
          <p className="text-slate-500 text-sm mt-1">Gestiona tus comercios vinculados a los gastos</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={abrirModalCrear} className="btn-primario flex items-center gap-2">
          <Plus size={16} /> Nuevo comercio
        </motion.button>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total comercios', valor: comercios.length,                                      icon: '🏪', color: 'var(--acento)' },
          { label: 'Activos',         valor: comercios.filter(c => c.estado === 'ACTIVO').length,   icon: '✅', color: '#10b981'      },
          { label: 'Inactivos',       valor: comercios.filter(c => c.estado !== 'ACTIVO').length,   icon: '⏸️', color: '#94a3b8'      },
        ].map(({ label, valor, icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} className="tarjeta-vidrio p-4">
            <span className="text-xl">{icon}</span>
            <p className="text-xs text-slate-500 mt-2">{label}</p>
            <p className="text-2xl font-display font-bold mt-1" style={{ color }}>{valor}</p>
          </motion.div>
        ))}
      </div>

      {/* Búsqueda */}
      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
        <input type="text" placeholder="Buscar por nombre, actividad o ciudad…"
          value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          className="input-premium pl-10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Lista */}
        <div className="lg:col-span-2">
          {comerciosFiltrados.length === 0 ? (
            <EstadoVacio icono="🏪" titulo="No hay comercios registrados"
              descripcion="Agrega tu primer comercio para vincularlo a los gastos."
              accion={abrirModalCrear} textoAccion="Agregar comercio" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence>
                {comerciosFiltrados.map((comercio) => (
                  <TarjetaComercio key={comercio.id} comercio={comercio}
                    onSeleccionar={setComercioDetalle}
                    onEditar={abrirModalEditar}
                    onEliminar={manejarEliminar} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Panel de detalle */}
        <div>
          {comercioDetalle ? (
            <motion.div key={comercioDetalle.id} initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }} className="tarjeta-vidrio p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(99,102,241,0.2)' }}>
                  <Store size={22} style={{ color: 'var(--acento)' }} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-200">{comercioDetalle.nombre}</h3>
                  <p className="text-xs text-slate-500">{comercioDetalle.actividad}</p>
                </div>
              </div>

              <div className="divisor-gradiente" />

              <div className="space-y-2.5">
                {comercioDetalle.nit && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Hash size={12} style={{ color: 'var(--acento)' }} />
                    <span>NIT: {comercioDetalle.nit}</span>
                  </div>
                )}
                {comercioDetalle.actividad && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Briefcase size={12} style={{ color: 'var(--acento)' }} />
                    <span>{comercioDetalle.actividad}</span>
                  </div>
                )}
                {comercioDetalle.contacto && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Phone size={12} style={{ color: 'var(--acento)' }} />
                    <span>{comercioDetalle.contacto}</span>
                  </div>
                )}
                {comercioDetalle.direccion && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <MapPin size={12} style={{ color: 'var(--acento)' }} />
                    <span>{comercioDetalle.direccion}</span>
                  </div>
                )}
                {comercioDetalle.ciudad && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <MapPin size={12} style={{ color: '#06b6d4' }} />
                    <span>{comercioDetalle.ciudad}</span>
                  </div>
                )}
                {comercioDetalle.regimenTributario && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Building2 size={12} style={{ color: 'var(--acento)' }} />
                    <span>{comercioDetalle.regimenTributario.replace(/_/g, ' ')}</span>
                  </div>
                )}
                {comercioDetalle.fechaRegistro && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar size={12} style={{ color: 'var(--acento)' }} />
                    <span>Registrado: {comercioDetalle.fechaRegistro}</span>
                  </div>
                )}
              </div>

              <button onClick={() => abrirModalEditar(comercioDetalle)}
                className="btn-secundario w-full text-sm">
                Editar información
              </button>
            </motion.div>
          ) : (
            <div className="tarjeta-vidrio p-6 flex flex-col items-center justify-center text-center"
              style={{ minHeight: 160 }}>
              <Store size={28} className="mb-2" style={{ color: '#1e293b' }} />
              <p className="text-sm text-slate-600">Selecciona un comercio para ver sus detalles</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal crear / editar */}
      <Modal abierto={modalAbierto} alCerrar={() => setModalAbierto(false)}
        titulo={comercioEditando ? 'Editar comercio' : 'Registrar nuevo comercio'}>
        <form onSubmit={manejarGuardar} className="space-y-4">

          {/* Nombre */}
          <div>
            <label className="etiqueta">Nombre *</label>
            <div className="relative">
              <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
              <input type="text" name="nombre" value={formulario.nombre}
                onChange={manejarCambio} placeholder="Nombre del comercio" className="input-premium pl-10" required />
            </div>
          </div>

          {/* NIT + Estado */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="etiqueta">NIT *</label>
              <div className="relative">
                <Hash size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="text" name="nit" value={formulario.nit}
                  onChange={manejarCambio} placeholder="900111001-1" className="input-premium pl-10" required />
              </div>
            </div>
            <div>
              <label className="etiqueta">Estado *</label>
              <select name="estado" value={formulario.estado}
                onChange={manejarCambio} className="input-premium">
                <option value="ACTIVO">Activo</option>
                <option value="INACTIVO">Inactivo</option>
              </select>
            </div>
          </div>

          {/* Actividad + Contacto */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="etiqueta">Actividad *</label>
              <div className="relative">
                <Briefcase size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="text" name="actividad" value={formulario.actividad}
                  onChange={manejarCambio} placeholder="Ej: Restaurante" className="input-premium pl-10" required />
              </div>
            </div>
            <div>
              <label className="etiqueta">Contacto *</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="tel" name="contacto" value={formulario.contacto}
                  onChange={manejarCambio} placeholder="300 000 0000" className="input-premium pl-10" required />
              </div>
            </div>
          </div>

          {/* Dirección */}
          <div>
            <label className="etiqueta">Dirección *</label>
            <div className="relative">
              <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
              <input type="text" name="direccion" value={formulario.direccion}
                onChange={manejarCambio} placeholder="Calle 80 #10-20" className="input-premium pl-10" required />
            </div>
          </div>

          {/* Ciudad + Fecha de registro */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="etiqueta">Ciudad *</label>
              <select name="ciudad" value={formulario.ciudad}
                onChange={manejarCambio} className="input-premium">
                {CIUDADES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="etiqueta">Fecha de registro *</label>
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="date" name="fechaRegistro" value={formulario.fechaRegistro}
                  onChange={manejarCambio} className="input-premium pl-10" required />
              </div>
            </div>
          </div>

          {/* Régimen tributario (opcional) */}
          <div>
            <label className="etiqueta">Régimen tributario</label>
            <div className="relative">
              <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
              <select name="regimenTributario" value={formulario.regimenTributario}
                onChange={manejarCambio} className="input-premium pl-10">
                <option value="">Sin régimen</option>
                {REGIMENES.map((r) => (
                  <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="btn-secundario flex-1">Cancelar</button>
            <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primario flex-1">
              {comercioEditando ? 'Guardar cambios' : 'Registrar comercio'}
            </motion.button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Comercio
