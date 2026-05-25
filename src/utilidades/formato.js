// Utilidades de formato para la interfaz de Zent

// Formatea montos como pesos colombianos (o la moneda configurada)
export const formatearMoneda = (monto, moneda = 'COP') => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: moneda,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(monto)
}

// Formatea fechas en español legible
export const formatearFecha = (fecha) => {
  if (!fecha) return ''
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(fecha))
}

// Fecha corta sin año
export const formatearFechaCorta = (fecha) => {
  if (!fecha) return ''
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(fecha))
}

// Calcula el porcentaje de progreso entre dos valores
export const calcularPorcentaje = (actual, total) => {
  if (!total || total === 0) return 0
  return Math.min(Math.round((actual / total) * 100), 100)
}

// Trunca texto largo con puntos suspensivos
export const truncarTexto = (texto, limite = 50) => {
  if (!texto) return ''
  return texto.length > limite ? `${texto.substring(0, limite)}...` : texto
}

// Convierte bytes a formato legible
export const formatearBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const tamaños = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${tamaños[i]}`
}

// Retorna el nombre del mes actual en español
export const nombreMesActual = () => {
  return new Intl.DateTimeFormat('es-CO', { month: 'long' }).format(new Date())
}

// Genera colores consistentes por categoría
export const colorPorCategoria = (nombre) => {
  const colores = {
    'Alimentación': '#f59e0b',
    'Transporte': '#06b6d4',
    'Entretenimiento': '#8b5cf6',
    'Salud': '#10b981',
    'Educación': '#6366f1',
    'Hogar': '#f43f5e',
    'Ropa': '#a78bfa',
    'Tecnología': '#22d3ee',
    'Otros': '#94a3b8',
  }
  return colores[nombre] || '#6366f1'
}

// Tiempo relativo desde ahora (ej: "hace 2 días")
export const tiempoRelativo = (fecha) => {
  const ahora = new Date()
  const entonces = new Date(fecha)
  const difMs = ahora - entonces
  const difSeg = Math.floor(difMs / 1000)
  const difMin = Math.floor(difSeg / 60)
  const difHoras = Math.floor(difMin / 60)
  const difDias = Math.floor(difHoras / 24)

  if (difDias > 30) return formatearFechaCorta(fecha)
  if (difDias > 1)  return `hace ${difDias} días`
  if (difDias === 1) return 'ayer'
  if (difHoras > 1) return `hace ${difHoras} horas`
  if (difMin > 1)   return `hace ${difMin} minutos`
  return 'ahora mismo'
}
