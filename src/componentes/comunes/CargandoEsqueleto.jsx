export const EsqueletoFila = () => (
  <div className="flex items-center gap-4 px-5 py-4 animate-pulse">
    <div
      className="w-10 h-10 rounded-xl flex-shrink-0"
      style={{ background: 'rgba(255,255,255,0.08)' }}
    />
    <div className="flex-1 space-y-2">
      <div className="h-3 rounded-full w-3/4" style={{ background: 'rgba(255,255,255,0.08)' }} />
      <div className="h-2.5 rounded-full w-1/2" style={{ background: 'rgba(255,255,255,0.05)' }} />
    </div>
    <div className="h-4 w-20 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }} />
  </div>
)

const CargandoEsqueleto = () => (
  <div className="divide-y divide-white/[0.05]">
    {Array.from({ length: 5 }).map((_, i) => <EsqueletoFila key={i} />)}
  </div>
)

export default CargandoEsqueleto
