import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Search, Download, Archive,
  Pencil, Trash2, Calendar, DollarSign, Tag, FileText,
  Store, CreditCard, MapPin
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line
} from 'recharts'
import toast from 'react-hot-toast'
import usarGastosTienda   from '../tienda/gastosTienda'
import usarComercioTienda from '../tienda/comercioTienda'
import Modal              from '../componentes/comunes/Modal'
import EstadoVacio        from '../componentes/comunes/EstadoVacio'
import { EsqueletoFila }  from '../componentes/comunes/CargandoEsqueleto'
import { formatearMoneda, tiempoRelativo } from '../utilidades/formato'

// Estado inicial alineado a la tabla GASTOS
const formularioVacio = {
  descripcion:   '',
  valor:         '',          // columna VALOR
  establecimiento: '',        // columna ESTABLECIMIENTO
  categoriaId:   '',          // FK → CATEGORIA
  comercioId:    '',          // FK → COMERCIOS (opcional)
  medioPagoId:   '',          // FK → MEDIO_DE_PAGO
  fechaRegistro: new Date().toISOString().split('T')[0],  // columna FECHA_REGISTRO
  notas:         '',
}

const datosTendencia = [
  { semana: 'S1', total: 280000 },
  { semana: 'S2', total: 195000 },
  { semana: 'S3', total: 340000 },
  { semana: 'S4', total: 220000 },
]

const Gastos = () => {
  const {
    gastos, categorias, mediosPago, cargando,
    cargarGastos, cargarCategorias, cargarMediosPago,
    crearGasto, actualizarGasto, eliminarGasto,
  } = usarGastosTienda()
  const { comercios, cargarComercios } = usarComercioTienda()

  const [modalAbierto,  setModalAbierto]  = useState(false)
  const [gastoEditando, setGastoEditando] = useState(null)
  const [formulario,    setFormulario]    = useState(formularioVacio)
  const [busqueda,      setBusqueda]      = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [vistaActiva,   setVistaActiva]   = useState('lista')
  const [confirmEliminar, setConfirmEliminar] = useState(null)

  useEffect(() => {
    cargarGastos()
    cargarCategorias()
    cargarMediosPago()
    cargarComercios()
  }, [])

  // ── Filtrado ──────────────────────────────────────────────────────────────
  const gastosFiltrados = gastos.filter((g) => {
    const desc = g.descripcion?.toLowerCase() || ''
    const est  = g.establecimiento?.toLowerCase() || ''
    const coincideBusqueda = desc.includes(busqueda.toLowerCase()) || est.includes(busqueda.toLowerCase())
    const coincideCategoria = !categoriaFiltro || String(g.categoria?.id || g.categoriaId) === categoriaFiltro
    return coincideBusqueda && coincideCategoria
  })

  // La columna de monto en la tabla es VALOR
  const totalFiltrado = gastosFiltrados.reduce((acc, g) => acc + (g.valor || 0), 0)

  // ── Helpers para lookup de relaciones ────────────────────────────────────
  const nombreCategoria = (g) => g.categoria?.nombre || categorias.find(c => String(c.id) === String(g.categoria?.id))?.nombre || 'Sin categoría'
  const colorCategoria  = (g) => g.categoria?.color  || '#6366f1'
  const nombreMedioPago = (g) => g.medioPago?.nombre || mediosPago.find(m => String(m.id) === String(g.medioPago?.id))?.nombre || ''
  const nombreComercio  = (g) => g.comercio?.nombre  || comercios.find(c  => String(c.id) === String(g.comercio?.id))?.nombre || ''

  // ── Modal helpers ─────────────────────────────────────────────────────────
  const abrirModalCrear = () => {
    setGastoEditando(null)
    setFormulario(formularioVacio)
    setModalAbierto(true)
  }

  const abrirModalEditar = (gasto) => {
    setGastoEditando(gasto)
    setFormulario({
      descripcion:     gasto.descripcion    || '',
      valor:           gasto.valor          || '',
      establecimiento: gasto.establecimiento|| '',
      categoriaId:     gasto.categoria?.id  || gasto.categoriaId  || '',
      comercioId:      gasto.comercio?.id   || gasto.comercioId   || '',
      medioPagoId:     gasto.medioPago?.id  || gasto.medioPagoId  || '',
      fechaRegistro:   gasto.fechaRegistro  || gasto.fecha        || new Date().toISOString().split('T')[0],
      notas:           gasto.notas          || '',
    })
    setModalAbierto(true)
  }

  const manejarCambio = (e) => {
    const { name, value } = e.target
    setFormulario((prev) => ({ ...prev, [name]: value }))
  }

  const manejarGuardar = async (e) => {
    e.preventDefault()
    if (!formulario.descripcion || !formulario.valor) {
      toast.error('Descripción y valor son obligatorios')
      return
    }
    try {
      const datos = {
        ...formulario,
        valor:        parseFloat(formulario.valor),
        categoriaId:  formulario.categoriaId  || null,
        comercioId:   formulario.comercioId   ? parseInt(formulario.comercioId)   : null,
        medioPagoId:  formulario.medioPagoId  || null,
      }
      if (gastoEditando) {
        await actualizarGasto(gastoEditando.id, datos)
        toast.success('Gasto actualizado')
      } else {
        await crearGasto(datos)
        toast.success('Gasto registrado exitosamente')
      }
      setModalAbierto(false)
    } catch (error) {
      const mensaje = error?.response?.data?.detail
        || error?.response?.data?.message
        || 'Error al guardar el gasto'
      toast.error(mensaje)
    }
  }

  const manejarEliminar = async (id) => {
    try {
      await eliminarGasto(id)
      toast.success('Gasto eliminado')
      setConfirmEliminar(null)
    } catch {
      toast.error('No se pudo eliminar el gasto')
    }
  }

  // ── Exportar CSV ──────────────────────────────────────────────────────────
  const exportarCSV = () => {
    if (gastos.length === 0) { toast.error('No hay gastos para exportar'); return }
    const cab  = 'ID,Descripción,Valor,Establecimiento,Categoría,Comercio,Medio de pago,Fecha,Notas'
    const fila = (g) =>
      `${g.id},"${g.descripcion}",${g.valor},"${g.establecimiento || ''}","${nombreCategoria(g)}","${nombreComercio(g)}","${nombreMedioPago(g)}","${g.fechaRegistro || g.fecha || ''}","${g.notas || ''}"`
    const blob = new Blob([`${cab}\n${gastos.map(fila).join('\n')}`], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a'); a.href = url
    a.download = `gastos_zent_${new Date().toISOString().split('T')[0]}.csv`; a.click()
    URL.revokeObjectURL(url)
    toast.success(`${gastos.length} gastos exportados`)
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">Gastos</h1>
          <p className="text-slate-500 text-sm mt-1">Registra y controla cada peso que sale de tu bolsillo</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={exportarCSV} className="btn-secundario flex items-center gap-2">
            <Download size={15} /> Exportar
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={abrirModalCrear} className="btn-primario flex items-center gap-2">
            <Plus size={16} /> Nuevo gasto
          </motion.button>
        </div>
      </div>

      {/* Resumen rápido */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total filtrado',  valor: formatearMoneda(totalFiltrado),                                              color: '#f43f5e' },
          { label: 'Promedio',        valor: formatearMoneda(gastosFiltrados.length ? Math.round(totalFiltrado / gastosFiltrados.length) : 0), color: '#f59e0b' },
          { label: 'Gasto más alto',  valor: formatearMoneda(Math.max(...gastosFiltrados.map(g => g.valor || 0), 0)),    color: '#8b5cf6' },
          { label: 'Total registros', valor: gastosFiltrados.length,                                                      color: '#06b6d4' },
        ].map(({ label, valor, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }} className="tarjeta-vidrio p-4">
            <p className="text-xs text-slate-500 mb-1">{label}</p>
            <p className="text-xl font-display font-bold" style={{ color }}>{valor}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs de vista */}
      <div className="flex items-center gap-1 p-1 rounded-xl w-fit" style={{ background: 'rgba(255,255,255,0.05)' }}>
        {['lista', 'graficas'].map((v) => (
          <button key={v} onClick={() => setVistaActiva(v)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: vistaActiva === v ? 'rgba(99,102,241,0.2)' : 'transparent',
              color: vistaActiva === v ? '#a5bbfd' : '#64748b',
              border: vistaActiva === v ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
            }}>
            {v === 'lista' ? '📋 Lista' : '📊 Gráficas'}
          </button>
        ))}
      </div>

      {vistaActiva === 'lista' ? (
        <>
          {/* Filtros */}
          <div className="tarjeta-vidrio p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
                <input type="text" placeholder="Buscar por descripción o establecimiento…"
                  value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                  className="input-premium pl-9 py-2.5 text-sm" />
              </div>
              <div className="relative">
                <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <select value={categoriaFiltro} onChange={(e) => setCategoriaFiltro(e.target.value)}
                  className="input-premium pl-9 pr-4 py-2.5 text-sm appearance-none min-w-[180px]">
                  <option value="">Todas las categorías</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Lista */}
          <div className="tarjeta-vidrio overflow-hidden">
            {cargando ? (
              <div className="divide-y divide-white/[0.05]">
                {Array.from({ length: 5 }).map((_, i) => <EsqueletoFila key={i} />)}
              </div>
            ) : gastosFiltrados.length === 0 ? (
              <EstadoVacio icono="💸" titulo="No hay gastos registrados"
                descripcion="Registra tu primer gasto para comenzar."
                accion={abrirModalCrear} textoAccion="Registrar gasto" />
            ) : (
              <div className="divide-y divide-white/[0.04]">
                <AnimatePresence>
                  {gastosFiltrados.map((gasto, i) => (
                    <motion.div key={gasto.id}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.03 }}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.03] transition-colors group">

                      {/* Icono categoría */}
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                        style={{ background: `${colorCategoria(gasto)}18` }}>
                        {gasto.categoria?.emoji || '💰'}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-200 truncate">{gasto.descripcion}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="text-xs font-medium" style={{ color: colorCategoria(gasto) }}>
                            {nombreCategoria(gasto)}
                          </span>
                          {(gasto.establecimiento || nombreComercio(gasto)) && (
                            <>
                              <span className="text-slate-600">·</span>
                              <span className="text-xs text-slate-500 flex items-center gap-1">
                                <MapPin size={10} />
                                {gasto.establecimiento || nombreComercio(gasto)}
                              </span>
                            </>
                          )}
                          {nombreMedioPago(gasto) && (
                            <>
                              <span className="text-slate-600">·</span>
                              <span className="text-xs text-slate-500 flex items-center gap-1">
                                <CreditCard size={10} />
                                {nombreMedioPago(gasto)}
                              </span>
                            </>
                          )}
                          <span className="text-slate-600">·</span>
                          <span className="text-xs text-slate-500">
                            {tiempoRelativo(gasto.fechaRegistro || gasto.fecha)}
                          </span>
                        </div>
                      </div>

                      {/* Valor (columna VALOR de la tabla) */}
                      <span className="text-base font-bold flex-shrink-0" style={{ color: '#fb7185' }}>
                        -{formatearMoneda(gasto.valor)}
                      </span>

                      {/* Acciones hover */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => abrirModalEditar(gasto)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ color: '#6366f1' }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(99,102,241,0.15)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                          <Pencil size={14} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => setConfirmEliminar(gasto.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ color: '#f43f5e' }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(244,63,94,0.15)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                          <Trash2 size={14} />
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="tarjeta-vidrio p-6">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">Tendencia semanal</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={datosTendencia}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="semana" tick={{ fill: '#475569', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'rgba(10,10,25,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10, color: '#e2e8f0', fontSize: 12 }}
                  formatter={(v) => [formatearMoneda(v), 'Total']} />
                <Line type="monotone" dataKey="total" stroke="var(--acento)" strokeWidth={2.5}
                  dot={{ fill: 'var(--acento)', strokeWidth: 0, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }} className="tarjeta-vidrio p-6">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">Gastos por categoría</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categorias.slice(0, 6).map((c) => ({
                nombre: c.nombre,
                monto: gastos.filter(g => String(g.categoria?.id || g.categoriaId) === String(c.id)).reduce((s, g) => s + (g.valor || 0), 0),
              })).filter(c => c.monto > 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="nombre" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'rgba(10,10,25,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10, color: '#e2e8f0', fontSize: 12 }}
                  formatter={(v) => [formatearMoneda(v), 'Total']} />
                <Bar dataKey="monto" fill="var(--acento)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      )}

      {/* ── Modal crear / editar ─────────────────────────────────────────── */}
      <Modal abierto={modalAbierto} alCerrar={() => setModalAbierto(false)}
        titulo={gastoEditando ? 'Editar gasto' : 'Registrar nuevo gasto'}>
        <form onSubmit={manejarGuardar} className="space-y-4">

          {/* Descripción */}
          <div>
            <label className="etiqueta">Descripción *</label>
            <div className="relative">
              <FileText size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
              <input type="text" name="descripcion" value={formulario.descripcion}
                onChange={manejarCambio} placeholder="¿En qué gastaste?" className="input-premium pl-10" />
            </div>
          </div>

          {/* Valor y Categoría */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="etiqueta">Valor *</label>
              <div className="relative">
                <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="number" name="valor" value={formulario.valor}
                  onChange={manejarCambio} placeholder="0" min="0" className="input-premium pl-10" />
              </div>
            </div>
            <div>
              <label className="etiqueta">Categoría</label>
              <select name="categoriaId" value={formulario.categoriaId}
                onChange={manejarCambio} className="input-premium appearance-none">
                <option value="">Seleccionar</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Establecimiento y Fecha */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="etiqueta">Establecimiento</label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="text" name="establecimiento" value={formulario.establecimiento}
                  onChange={manejarCambio} placeholder="¿Dónde fue?" className="input-premium pl-10" />
              </div>
            </div>
            <div>
              <label className="etiqueta">Fecha</label>
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input type="date" name="fechaRegistro" value={formulario.fechaRegistro}
                  onChange={manejarCambio} className="input-premium pl-10" />
              </div>
            </div>
          </div>

          {/* Comercio y Medio de pago */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="etiqueta">Comercio (opcional)</label>
              <div className="relative">
                <Store size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <select name="comercioId" value={formulario.comercioId}
                  onChange={manejarCambio} className="input-premium pl-10 appearance-none">
                  <option value="">— Sin comercio —</option>
                  {comercios.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="etiqueta">Medio de pago</label>
              <div className="relative">
                <CreditCard size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <select name="medioPagoId" value={formulario.medioPagoId}
                  onChange={manejarCambio} className="input-premium pl-10 appearance-none">
                  <option value="">— Seleccionar —</option>
                  {mediosPago.map((m) => (
                    <option key={m.id} value={m.id}>{m.nombre}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className="etiqueta">Notas (opcional)</label>
            <textarea name="notas" value={formulario.notas} onChange={manejarCambio}
              placeholder="Agrega una nota…" rows={2} className="input-premium resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="btn-secundario flex-1">Cancelar</button>
            <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primario flex-1">
              {gastoEditando ? 'Guardar cambios' : 'Registrar gasto'}
            </motion.button>
          </div>
        </form>
      </Modal>

      {/* ── Modal confirmar eliminación ── */}
      <Modal abierto={!!confirmEliminar} alCerrar={() => setConfirmEliminar(null)}
        titulo="Eliminar gasto" ancho="max-w-sm">
        <div className="text-center">
          <div className="text-5xl mb-4">🗑️</div>
          <p className="text-slate-300 text-sm mb-6">¿Estás seguro? Esta acción no se puede deshacer.</p>
          <div className="flex gap-3">
            <button onClick={() => setConfirmEliminar(null)} className="btn-secundario flex-1">Cancelar</button>
            <button onClick={() => manejarEliminar(confirmEliminar)} className="btn-peligro flex-1">Sí, eliminar</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Gastos
