import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Search, Tag, Pencil, Trash2, Hash, FileText, User, Calendar, AlignLeft
} from 'lucide-react'
import toast from 'react-hot-toast'
import usarCategoriaTienda from '../tienda/categoriaTienda'
import Modal      from '../componentes/comunes/Modal'
import EstadoVacio from '../componentes/comunes/EstadoVacio'

const hoyISO = () => new Date().toISOString().split('T')[0]

const EMOJIS_CATEGORIAS = [
  '🍔','🍕','🍜','🛒','🥗','🍱','🍎','☕',
  '🚗','🚌','🚕','🏍️','✈️','🚲','⛽','🛵',
  '📚','🎓','📖','✏️','🖊️','🏫','💻','🔬',
  '🏥','💊','🩺','🩹','💉','🦷','🏋️','🧘',
  '🎬','🎮','🎵','🎭','🎯','🎪','🎲','🎨',
  '🏠','💼','👗','🔧','📱','🛍️','🎁','💡',
]

const formularioVacio = {
  nombre:        '',
  responsable:   '',
  codigo:        '',
  fechaCreacion: hoyISO(),
  estado:        'Activo',
  justificacion: '',
  descripcion:   '',
  emoji:         '',
}

const TarjetaCategoria = ({ categoria, onSeleccionar, onEditar, onEliminar }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.95 }}
    whileHover={{ y: -3 }}
    className="tarjeta-vidrio p-5 cursor-pointer group"
    onClick={() => onSeleccionar(categoria)}
  >
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl"
          style={{ background: 'rgba(99,102,241,0.15)' }}>
          {categoria.emoji || <Tag size={20} style={{ color: 'var(--acento)' }} />}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200">{categoria.nombre}</h3>
          {categoria.descripcion && (
            <span className="text-xs px-2 py-0.5 rounded-full mt-0.5 inline-block"
              style={{ background: 'rgba(6,182,212,0.1)', color: '#22d3ee' }}>
              {categoria.descripcion}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0"
        style={{
          background: categoria.estado === 'Activo' ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
          color:      categoria.estado === 'Activo' ? '#34d399' : '#94a3b8',
        }}>
        <div className="w-1.5 h-1.5 rounded-full"
          style={{ background: categoria.estado === 'Activo' ? '#34d399' : '#94a3b8' }} />
        {categoria.estado === 'Activo' ? 'Activa' : 'Inactiva'}
      </div>
    </div>

    {categoria.codigo && (
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
        <Hash size={11} /> Código: {categoria.codigo}
      </div>
    )}

    <div className="flex gap-2 pt-3 border-t border-white/[0.05] opacity-0 group-hover:opacity-100 transition-opacity"
      onClick={(e) => e.stopPropagation()}>
      <button onClick={() => onEditar(categoria)}
        className="flex-1 py-1.5 rounded-lg text-xs font-medium"
        style={{ color: 'var(--acento)', background: 'rgba(99,102,241,0.1)' }}>
        <Pencil size={12} className="inline mr-1" /> Editar
      </button>
      <button onClick={() => onEliminar(categoria.id)}
        className="flex-1 py-1.5 rounded-lg text-xs font-medium"
        style={{ color: '#f43f5e', background: 'rgba(244,63,94,0.1)' }}>
        <Trash2 size={12} className="inline mr-1" /> Eliminar
      </button>
    </div>
  </motion.div>
)

const Categorias = () => {
  const { categorias, cargando, cargarCategorias, crearCategoria, actualizarCategoria, eliminarCategoria } = usarCategoriaTienda()
  const [modalAbierto,       setModalAbierto]       = useState(false)
  const [categoriaEditando,  setCategoriaEditando]  = useState(null)
  const [categoriaDetalle,   setCategoriaDetalle]   = useState(null)
  const [formulario,         setFormulario]         = useState(formularioVacio)
  const [busqueda,           setBusqueda]           = useState('')

  useEffect(() => { cargarCategorias() }, [])

  const categoriasFiltradas = categorias.filter((c) =>
    c.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
  )

  const abrirModalCrear = () => {
    setCategoriaEditando(null)
    setFormulario(formularioVacio)
    setModalAbierto(true)
  }

  const abrirModalEditar = (categoria) => {
    setCategoriaEditando(categoria)
    setFormulario({
      nombre:        categoria.nombre        || '',
      responsable:   categoria.responsable   || '',
      codigo:        categoria.codigo        || '',
      fechaCreacion: categoria.fechaCreacion || hoyISO(),
      estado:        categoria.estado        || 'Activo',
      justificacion: categoria.justificacion || '',
      descripcion:   categoria.descripcion   || '',
      emoji:         categoria.emoji         || '',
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
      if (categoriaEditando) {
        await actualizarCategoria(categoriaEditando.id, formulario)
        toast.success('Categoría actualizada')
      } else {
        await crearCategoria(formulario)
        toast.success('Categoría registrada')
      }
      setModalAbierto(false)
    } catch {
      toast.error('Error al guardar la categoría')
    }
  }

  const manejarEliminar = async (id) => {
    try {
      await eliminarCategoria(id)
      toast.success('Categoría eliminada')
      if (categoriaDetalle?.id === id) setCategoriaDetalle(null)
    } catch {
      toast.error('No se pudo eliminar la categoría')
    }
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">Categorías</h1>
          <p className="text-slate-500 text-sm mt-1">Organiza tus gastos por tipo de categoría</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={abrirModalCrear} className="btn-primario flex items-center gap-2">
          <Plus size={16} /> Nueva categoría
        </motion.button>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total categorías', valor: categorias.length,                                        icon: '🏷️', color: 'var(--acento)' },
          { label: 'Activas',          valor: categorias.filter(c => c.estado === 'Activo').length,     icon: '✅', color: '#10b981'      },
          { label: 'Inactivas',        valor: categorias.filter(c => c.estado !== 'Activo').length,     icon: '⏸️', color: '#94a3b8'      },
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
        <input type="text" placeholder="Buscar por nombre o descripción…"
          value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          className="input-premium pl-10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Lista */}
        <div className="lg:col-span-2">
          {cargando ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="tarjeta-vidrio p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }} />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 rounded" style={{ background: 'rgba(255,255,255,0.07)', width: '60%' }} />
                      <div className="h-2 rounded" style={{ background: 'rgba(255,255,255,0.04)', width: '40%' }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : categoriasFiltradas.length === 0 ? (
            <EstadoVacio icono="🏷️" titulo="No hay categorías registradas"
              descripcion="Agrega tu primera categoría para organizar tus gastos."
              accion={abrirModalCrear} textoAccion="Agregar categoría" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence>
                {categoriasFiltradas.map((categoria) => (
                  <TarjetaCategoria key={categoria.id} categoria={categoria}
                    onSeleccionar={setCategoriaDetalle}
                    onEditar={abrirModalEditar}
                    onEliminar={manejarEliminar} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Panel de detalle */}
        <div>
          {categoriaDetalle ? (
            <motion.div key={categoriaDetalle.id} initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }} className="tarjeta-vidrio p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-3xl"
                  style={{ background: 'rgba(99,102,241,0.2)' }}>
                  {categoriaDetalle.emoji || <Tag size={22} style={{ color: 'var(--acento)' }} />}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-200">{categoriaDetalle.nombre}</h3>
                  <p className="text-xs text-slate-500">{categoriaDetalle.descripcion}</p>
                </div>
              </div>

              <div className="divisor-gradiente" />

              <div className="space-y-2.5">
                {categoriaDetalle.codigo && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Hash size={12} style={{ color: 'var(--acento)' }} />
                    <span>Código: {categoriaDetalle.codigo}</span>
                  </div>
                )}
                {categoriaDetalle.responsable && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <User size={12} style={{ color: 'var(--acento)' }} />
                    <span>Responsable: {categoriaDetalle.responsable}</span>
                  </div>
                )}
                {categoriaDetalle.fechaCreacion && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar size={12} style={{ color: 'var(--acento)' }} />
                    <span>Creado: {categoriaDetalle.fechaCreacion}</span>
                  </div>
                )}
                {categoriaDetalle.justificacion && (
                  <div className="flex items-start gap-2 text-xs text-slate-400">
                    <AlignLeft size={12} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--acento)' }} />
                    <span>Justificación: {categoriaDetalle.justificacion}</span>
                  </div>
                )}
                {categoriaDetalle.descripcion && (
                  <div className="flex items-start gap-2 text-xs text-slate-400">
                    <FileText size={12} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--acento)' }} />
                    <span>{categoriaDetalle.descripcion}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="w-2 h-2 rounded-full"
                    style={{ background: categoriaDetalle.estado === 'Activo' ? '#34d399' : '#94a3b8' }} />
                  <span>{categoriaDetalle.estado === 'Activo' ? 'Activa' : 'Inactiva'}</span>
                </div>
              </div>

              <button onClick={() => abrirModalEditar(categoriaDetalle)}
                className="btn-secundario w-full text-sm">
                Editar información
              </button>
            </motion.div>
          ) : (
            <div className="tarjeta-vidrio p-6 flex flex-col items-center justify-center text-center"
              style={{ minHeight: 160 }}>
              <Tag size={28} className="mb-2" style={{ color: '#1e293b' }} />
              <p className="text-sm text-slate-600">Selecciona una categoría para ver sus detalles</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal crear / editar */}
      <Modal abierto={modalAbierto} alCerrar={() => setModalAbierto(false)}
        titulo={categoriaEditando ? 'Editar categoría' : 'Nueva categoría'}>
        <form onSubmit={manejarGuardar} className="space-y-4">

          {/* Nombre */}
          <div>
            <label className="etiqueta">Nombre *</label>
            <div className="relative">
              <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
              <input type="text" name="nombre" value={formulario.nombre}
                onChange={manejarCambio} placeholder="Ej: Tecnología" className="input-premium pl-10" required />
            </div>
          </div>

          {/* Responsable + Código */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="etiqueta">Responsable *</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="text" name="responsable" value={formulario.responsable}
                  onChange={manejarCambio} placeholder="Ej: Administrador" className="input-premium pl-10" required />
              </div>
            </div>
            <div>
              <label className="etiqueta">Código *</label>
              <div className="relative">
                <Hash size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="number" name="codigo" value={formulario.codigo}
                  onChange={manejarCambio} placeholder="Ej: 1001" className="input-premium pl-10" required />
              </div>
            </div>
          </div>

          {/* Fecha de creación + Estado */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="etiqueta">Fecha de creación *</label>
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="date" name="fechaCreacion" value={formulario.fechaCreacion}
                  onChange={manejarCambio} className="input-premium pl-10" required />
              </div>
            </div>
            <div>
              <label className="etiqueta">Estado *</label>
              <select name="estado" value={formulario.estado}
                onChange={manejarCambio} className="input-premium">
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          {/* Justificación */}
          <div>
            <label className="etiqueta">Justificación *</label>
            <div className="relative">
              <AlignLeft size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
              <input type="text" name="justificacion" value={formulario.justificacion}
                onChange={manejarCambio} placeholder="Razón para crear esta categoría" className="input-premium pl-10" required />
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="etiqueta">Descripción *</label>
            <div className="relative">
              <FileText size={15} className="absolute left-3 top-0 mt-3 pointer-events-none" style={{ color: '#475569', left: '0.75rem' }} />
              <textarea name="descripcion" value={formulario.descripcion}
                onChange={manejarCambio} placeholder="Descripción detallada de la categoría"
                rows={3} className="input-premium pl-10 resize-none" required />
            </div>
          </div>

          {/* Emoji */}
          <div>
            <label className="etiqueta">
              Emoji representativo
              {formulario.emoji && (
                <span className="ml-2 text-base">{formulario.emoji}</span>
              )}
            </label>
            <div className="flex flex-wrap gap-1.5 mt-2 p-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              {EMOJIS_CATEGORIAS.map((em) => (
                <button key={em} type="button"
                  onClick={() => setFormulario((prev) => ({ ...prev, emoji: prev.emoji === em ? '' : em }))}
                  className="w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-all"
                  style={{
                    background: formulario.emoji === em ? 'rgba(99,102,241,0.3)' : 'transparent',
                    outline: formulario.emoji === em ? '2px solid rgba(99,102,241,0.6)' : 'none',
                  }}>
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="btn-secundario flex-1">Cancelar</button>
            <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primario flex-1">
              {categoriaEditando ? 'Guardar cambios' : 'Crear categoría'}
            </motion.button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Categorias
