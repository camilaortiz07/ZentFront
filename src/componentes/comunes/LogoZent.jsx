const tamanios = {
  sm: { size: 22, text: 'text-sm' },
  md: { size: 28, text: 'text-base' },
  lg: { size: 36, text: 'text-xl' },
}

const LogoZent = ({ tamano = 'md' }) => {
  const cfg = tamanios[tamano] || tamanios.md
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="rounded-xl flex items-center justify-center font-bold text-white flex-shrink-0"
        style={{
          width:      cfg.size,
          height:     cfg.size,
          fontSize:   Math.round(cfg.size * 0.55),
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          boxShadow:  '0 0 20px rgba(99,102,241,0.35)',
        }}
      >
        Z
      </div>
      <span className={`font-display font-bold text-slate-100 ${cfg.text}`}>Zent</span>
    </div>
  )
}

export default LogoZent
