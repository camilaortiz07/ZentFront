const BarraProgreso = ({
  porcentaje = 0,
  color,
  altura = 8,
  mostrarPorcentaje = true,
  etiqueta,
  className = '',
}) => {
  const pct = Math.min(100, Math.max(0, porcentaje))
  const relleno = color || 'linear-gradient(90deg, var(--acento), var(--acento-claro))'

  return (
    <div className={className}>
      {(etiqueta || mostrarPorcentaje) && (
        <div className="flex justify-between items-center mb-1">
          {etiqueta && <span className="text-xs text-slate-500">{etiqueta}</span>}
          {mostrarPorcentaje && (
            <span className="text-xs font-semibold text-slate-400">{pct}%</span>
          )}
        </div>
      )}
      <div
        className="w-full rounded-full overflow-hidden"
        style={{ height: altura, background: 'rgba(255,255,255,0.08)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%`, background: relleno }}
        />
      </div>
    </div>
  )
}

export default BarraProgreso
