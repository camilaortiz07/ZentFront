import { motion } from 'framer-motion'

const EstadoVacio = ({ icono, titulo, descripcion, accion, textoAccion }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center py-16 text-center"
  >
    <div className="text-5xl mb-4">{icono}</div>
    <h3 className="text-base font-semibold text-slate-300 mb-2">{titulo}</h3>
    {descripcion && (
      <p className="text-sm text-slate-500 mb-6 max-w-xs leading-relaxed">{descripcion}</p>
    )}
    {accion && textoAccion && (
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={accion}
        className="btn-primario text-sm px-5 py-2.5"
      >
        {textoAccion}
      </motion.button>
    )}
  </motion.div>
)

export default EstadoVacio
