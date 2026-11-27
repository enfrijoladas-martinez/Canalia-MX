// Reglas de negocio: precios por volumen, mínimos, envíos y estados de pedido.

const formato = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
export const dinero = (n) => formato.format(Math.round(n || 0))

export function unidadTexto(producto, cantidad = 2) {
  if (producto.unidad === 'paquete') {
    return cantidad === 1 ? `paquete de ${producto.piezasPorUnidad}` : `paquetes de ${producto.piezasPorUnidad}`
  }
  return cantidad === 1 ? 'pieza' : 'piezas'
}

export const precioDesde = (producto) => Math.min(...producto.escalas.map((e) => e.precio))

// Escala que aplica para una cantidad y la siguiente (para decir "con N más bajas de precio").
export function escalaPara(producto, cantidad) {
  const escalas = [...producto.escalas].sort((a, b) => a.desde - b.desde)
  let actual = escalas[0]
  for (const e of escalas) if (cantidad >= e.desde) actual = e
  const siguiente = escalas.find((e) => e.desde > cantidad) || null
  return { actual, siguiente }
}

// Une el carrito con el catálogo. El precio se calcula con el total del modelo (todos sus colores).
export function lineasCarrito(carrito, productos) {
  const totalPorProducto = {}
  for (const l of carrito) totalPorProducto[l.productoId] = (totalPorProducto[l.productoId] || 0) + l.cantidad
  return carrito
    .map((l) => {
      const producto = productos.find((p) => p.id === l.productoId)
      if (!producto) return null
      const total = totalPorProducto[l.productoId]
      const { actual, siguiente } = escalaPara(producto, total)
      const piezas = l.cantidad * producto.piezasPorUnidad
      return {
        ...l,
        producto,
        totalProducto: total,
        precioPieza: actual.precio,
        piezas,
        subtotal: piezas * actual.precio,
        siguiente,
        faltaMinimo: total < producto.minimo ? producto.minimo - total : 0
      }
    })
    .filter(Boolean)
}

export function resumenCarrito(lineas, config) {
  const subtotal = lineas.reduce((s, l) => s + l.subtotal, 0)
  const piezas = lineas.reduce((s, l) => s + l.piezas, 0)
  const pendientesMinimo = [...new Map(lineas.filter((l) => l.faltaMinimo).map((l) => [l.productoId, l])).values()]
  const faltaPedidoMinimo = Math.max(0, config.mayoreo.pedidoMinimo - subtotal)
  return {
    subtotal,
    piezas,
    pendientesMinimo,
    faltaPedidoMinimo,
    valido: lineas.length > 0 && !pendientesMinimo.length && !faltaPedidoMinimo
  }
}

export function costoEnvio(config, tipo, estado, subtotal) {
  const e = config.envios
  if (tipo === 'recoger') return { costo: 0, estimado: e.recoger.estimado }
  if (tipo === 'local') {
    return { costo: subtotal >= e.local.gratisDesde ? 0 : e.local.costo, estimado: e.local.estimado }
  }
  if (tipo === 'nacional') {
    const region = e.nacional.regiones[e.nacional.estados[estado]]
    if (!region) return { costo: null, estimado: 'Elige un estado para calcular' }
    return { costo: subtotal >= e.nacional.gratisDesde ? 0 : region.costo, estimado: region.estimado }
  }
  return { costo: 0, estimado: '' }
}

export function metodosDePago(config, entrega) {
  const metodos = config.pagos.modo === 'pasarela' ? ['tarjeta'] : ['transferencia']
  if (entrega === 'recoger' && config.pagos.efectivoAlRecoger) metodos.push('efectivo')
  return metodos
}

export const ESTADOS = {
  pendiente_pago: { texto: 'Pendiente de pago', tono: 'alerta' },
  pago_en_revision: { texto: 'Comprobante en revisión', tono: 'info' },
  por_pagar_en_tienda: { texto: 'Paga al recoger', tono: 'info' },
  en_preparacion: { texto: 'En preparación', tono: 'progreso' },
  enviado: { texto: 'Enviado', tono: 'progreso' },
  listo_recoger: { texto: 'Listo para recoger', tono: 'progreso' },
  entregado: { texto: 'Entregado', tono: 'ok' },
  cancelado: { texto: 'Cancelado', tono: 'gris' }
}

export const METODOS = {
  tarjeta: 'Tarjeta (pasarela en línea)',
  transferencia: 'Transferencia / depósito',
  efectivo: 'Efectivo al recoger',
  efectivo_tienda: 'Efectivo (en tienda)',
  terminal: 'Tarjeta con terminal',
  transferencia_tienda: 'Transferencia (en tienda)'
}

export const ENTREGAS = {
  recoger: 'Recoger en tienda',
  local: 'Envío local CDMX',
  nacional: 'Envío nacional',
  mostrador: 'Venta en tienda'
}

// Precio por pieza en la tienda física: mayoreo (por escalas) o menudeo (precio al público).
export function precioTienda(producto, cantidadTotal, tipo) {
  if (tipo === 'menudeo' && producto.precioPublicoSugerido > 0) return producto.precioPublicoSugerido
  return escalaPara(producto, cantidadTotal).actual.precio
}

// Pasos que ve el cliente en el seguimiento de su pedido.
export function pasosPedido(pedido) {
  const pagado = pedido.pago.metodo === 'efectivo' ? 'Pedido confirmado' : 'Pago confirmado'
  const salida = pedido.entrega.tipo === 'recoger' ? ['listo_recoger', 'Listo para recoger'] : ['enviado', 'Enviado']
  const pasos = [
    ['recibido', 'Pedido recibido'],
    ['pagado', pagado],
    ['en_preparacion', 'En preparación'],
    salida,
    ['entregado', 'Entregado']
  ]
  const indice = {
    pendiente_pago: 0,
    pago_en_revision: 0,
    por_pagar_en_tienda: 1,
    en_preparacion: 2,
    enviado: 3,
    listo_recoger: 3,
    entregado: 4
  }[pedido.estado] ?? 0
  return pasos.map(([clave, texto], i) => ({ clave, texto, hecho: i <= indice, actual: i === indice }))
}

// Botones que ve la tienda según el estado del pedido.
export function accionesPedido(pedido) {
  const { estado, entrega, pago } = pedido
  const acciones = []
  if (estado === 'pago_en_revision') {
    acciones.push(['confirmar_pago', 'Confirmar pago', 'primario'], ['rechazar_pago', 'Rechazar comprobante', 'peligro'])
  }
  if (estado === 'pendiente_pago' && pago.metodo !== 'tarjeta') acciones.push(['confirmar_pago', 'Marcar como pagado', 'secundario'])
  if (estado === 'por_pagar_en_tienda') acciones.push(['preparar', 'Empezar a preparar', 'primario'])
  if (estado === 'en_preparacion') {
    acciones.push(entrega.tipo === 'recoger' ? ['listo_recoger', 'Marcar listo para recoger', 'primario'] : ['enviar', 'Marcar como enviado', 'primario'])
  }
  if (estado === 'enviado') acciones.push(['entregar', 'Marcar entregado', 'primario'])
  if (estado === 'listo_recoger') {
    acciones.push(['entregar', pago.estado === 'pagado' ? 'Marcar entregado' : 'Entregado y cobrado', 'primario'])
  }
  if (!['enviado', 'entregado', 'cancelado'].includes(estado)) acciones.push(['cancelar', 'Cancelar pedido', 'peligro-suave'])
  return acciones
}

export const fechaCorta = (iso) =>
  new Date(iso).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function hace(iso) {
  const min = Math.round((Date.now() - new Date(iso)) / 60000)
  if (min < 1) return 'ahora'
  if (min < 60) return `hace ${min} min`
  if (min < 1440) return `hace ${Math.round(min / 60)} h`
  return `hace ${Math.round(min / 1440)} d`
}
