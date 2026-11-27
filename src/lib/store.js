// Almacenamiento de la demo: todo vive en el navegador (localStorage).
// Para producción, estas funciones se reemplazan por llamadas a un backend
// (por ejemplo Supabase) sin cambiar las pantallas.
import { useSyncExternalStore } from 'react'
import marca from '../config/marca.json'
import * as catalogo from '../data/catalogo.js'

const PREFIJO = marca.nombre.toLowerCase().replace(/\W+/g, '') + ':'
const canal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(PREFIJO + 'eventos') : null

function leer(clave, porDefecto) {
  try {
    const v = localStorage.getItem(PREFIJO + clave)
    return v === null ? porDefecto : JSON.parse(v)
  } catch {
    return porDefecto
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor))
  } catch (e) {
    throw new Error('No hay espacio en el almacenamiento del navegador. ' + e.message, { cause: e })
  }
}

// --- Suscripción para que React se entere de los cambios (también entre pestañas) ---
let version = 0
const oyentes = new Set()
const oyentesEventos = new Set()

function avisar(evento) {
  version++
  oyentes.forEach((fn) => fn())
  if (evento) canal?.postMessage(evento)
}

canal?.addEventListener('message', (e) => {
  version++
  oyentes.forEach((fn) => fn())
  oyentesEventos.forEach((fn) => fn(e.data))
})

window.addEventListener('storage', (e) => {
  if (e.key?.startsWith(PREFIJO)) avisar()
})

export function escucharEventos(fn) {
  oyentesEventos.add(fn)
  return () => oyentesEventos.delete(fn)
}

const suscribir = (fn) => {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}

// Lee datos del almacenamiento y vuelve a dibujar cuando cambian.
export function useDatos(lector) {
  useSyncExternalStore(suscribir, () => version)
  return lector()
}

// --- Ajustes y configuración ---
export function getConfig() {
  const ajustes = leer('ajustes', {})
  return {
    ...marca,
    pagos: {
      ...marca.pagos,
      ...(ajustes.modoPago ? { modo: ajustes.modoPago } : {}),
      pasarela: {
        ...marca.pagos.pasarela,
        ...(ajustes.proveedor ? { proveedor: ajustes.proveedor } : {})
      }
    }
  }
}

export function guardarAjustes(cambios) {
  guardar('ajustes', { ...leer('ajustes', {}), ...cambios })
  avisar({ tipo: 'ajustes' })
}

// --- Productos ---
export const getProductos = () => leer('productos', null) || catalogo.productos
export const getCategorias = () => catalogo.categorias
export const getProducto = (id) => getProductos().find((p) => p.id === id)

export function guardarProducto(producto) {
  const lista = getProductos()
  const i = lista.findIndex((p) => p.id === producto.id)
  if (i >= 0) lista[i] = producto
  else lista.unshift(producto)
  guardar('productos', lista)
  avisar({ tipo: 'productos' })
}

function moverStock(items, signo) {
  const lista = getProductos()
  for (const item of items) {
    const p = lista.find((x) => x.id === item.productoId)
    if (p) p.stock = Math.max(0, p.stock + signo * item.cantidad)
  }
  guardar('productos', lista)
}

// --- Carrito ---
export const getCarrito = () => leer('carrito', [])

export function agregarAlCarrito(productoId, color, cantidad) {
  const carrito = getCarrito()
  const linea = carrito.find((l) => l.productoId === productoId && l.color === color)
  if (linea) linea.cantidad += cantidad
  else carrito.push({ productoId, color, cantidad })
  guardar('carrito', carrito)
  avisar()
}

export function cambiarCantidad(productoId, color, cantidad) {
  let carrito = getCarrito()
  if (cantidad <= 0) {
    carrito = carrito.filter((l) => !(l.productoId === productoId && l.color === color))
  } else {
    carrito.find((l) => l.productoId === productoId && l.color === color).cantidad = cantidad
  }
  guardar('carrito', carrito)
  avisar()
}

// --- Pedidos ---
export const getPerfil = () => leer('perfil', null)
export const getPedidos = () => leer('pedidos', [])
export const getPedido = (id) => getPedidos().find((p) => p.id === id)
export const getMisPedidos = () => {
  const mios = leer('misPedidos', [])
  return getPedidos().filter((p) => mios.includes(p.id))
}

function guardarPedidos(lista) {
  guardar('pedidos', lista)
}

function siguienteFolio() {
  const n = leer('folio', 1040) + 1
  guardar('folio', n)
  return `${marca.nombre.slice(0, 3).toUpperCase()}-${n}`
}

export function crearPedido({ cliente, entrega, items, subtotal, envio, metodo }) {
  const config = getConfig()
  const estado = metodo === 'efectivo' ? 'por_pagar_en_tienda' : 'pendiente_pago'
  const ahora = new Date().toISOString()
  const pedido = {
    id: siguienteFolio(),
    creado: ahora,
    cliente,
    entrega,
    items,
    subtotal,
    envio,
    total: subtotal + envio,
    pago: { modo: config.pagos.modo, metodo, estado: 'pendiente', comprobante: null, nota: '' },
    estado,
    historial: [{ estado, fecha: ahora, nota: 'Pedido creado' }],
    guia: null,
    visto: false
  }
  guardarPedidos([pedido, ...getPedidos()])
  guardar('misPedidos', [pedido.id, ...leer('misPedidos', [])])
  guardar('perfil', { ...cliente, direccion: entrega.direccion || getPerfil()?.direccion })
  moverStock(items, -1)
  guardar('carrito', [])
  avisar({ tipo: 'pedido_nuevo', id: pedido.id, total: pedido.total, nombre: cliente.nombre })
  return pedido
}

// Cambia un pedido y deja registro en su historial.
export function actualizarPedido(id, cambios, nota) {
  const lista = getPedidos()
  const pedido = lista.find((p) => p.id === id)
  if (!pedido) return null
  const antes = pedido.estado
  Object.assign(pedido, typeof cambios === 'function' ? cambios(pedido) : cambios)
  if (pedido.estado !== antes || nota) {
    pedido.historial.push({ estado: pedido.estado, fecha: new Date().toISOString(), nota: nota || '' })
  }
  if (pedido.estado === 'cancelado' && antes !== 'cancelado') moverStock(pedido.items, 1)
  guardarPedidos(lista)
  avisar({ tipo: 'pedido_actualizado', id, estado: pedido.estado })
  return pedido
}

export function subirComprobante(id, comprobante) {
  return actualizarPedido(
    id,
    (p) => ({
      estado: 'pago_en_revision',
      pago: { ...p.pago, estado: 'en_revision', comprobante, nota: '' },
      visto: false
    }),
    'El cliente subió su comprobante'
  )
}

export function marcarVisto(id) {
  const lista = getPedidos()
  const p = lista.find((x) => x.id === id)
  if (p && !p.visto) {
    p.visto = true
    guardarPedidos(lista)
    avisar()
  }
}

// --- Ventas en la tienda física (mostrador) ---
// Se guardan junto con los pedidos en línea para que inventario y reportes sean uno solo.
export function crearVentaTienda({ items, total, metodo, cliente, recibido }) {
  const ahora = new Date().toISOString()
  const venta = {
    id: siguienteFolio(),
    creado: ahora,
    canal: 'tienda',
    cliente: {
      nombre: cliente.nombre.trim() || 'Cliente en tienda',
      negocio: '',
      telefono: cliente.telefono.replace(/\D/g, ''),
      email: ''
    },
    entrega: { tipo: 'mostrador', direccion: null, estimado: '' },
    items,
    subtotal: total,
    envio: 0,
    total,
    pago: { modo: 'tienda', metodo, estado: 'pagado', comprobante: null, nota: '', recibido: recibido || null },
    estado: 'entregado',
    historial: [{ estado: 'entregado', fecha: ahora, nota: 'Venta en tienda' }],
    guia: null,
    visto: true,
    vendedor: panelRol()
  }
  guardarPedidos([venta, ...getPedidos()])
  moverStock(items, -1)
  avisar({ tipo: 'venta_tienda', id: venta.id, total })
  return venta
}

export const ventasTiendaDeHoy = () => {
  const hoy = new Date().toDateString()
  return getPedidos().filter((p) => p.canal === 'tienda' && new Date(p.creado).toDateString() === hoy)
}

// --- Acceso al panel (demo con PIN) ---
// 'duena' ve todo; 'vendedor' solo puede vender en tienda.
export function panelRol() {
  const v = sessionStorage.getItem(PREFIJO + 'panel')
  return v === '1' ? 'duena' : v
}
export const panelAbierto = () => !!panelRol()

export function entrarPanel(pin) {
  const rol = pin === marca.panel.pin ? 'duena' : pin === marca.panel.pinVendedor ? 'vendedor' : null
  if (!rol) return false
  sessionStorage.setItem(PREFIJO + 'panel', rol)
  avisar()
  return true
}

export function salirPanel() {
  sessionStorage.removeItem(PREFIJO + 'panel')
  avisar()
}

// --- Datos de ejemplo ---
export function reiniciarDemo() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIJO))
    .forEach((k) => localStorage.removeItem(k))
  sembrar()
  avisar({ tipo: 'reinicio' })
}

function sembrar() {
  if (leer('sembrado', false)) return
  const haceHoras = (h) => new Date(Date.now() - h * 3600000).toISOString()
  const item = (productoId, color, cantidad) => {
    const p = catalogo.productos.find((x) => x.id === productoId)
    const precio = [...p.escalas].sort((a, b) => a.desde - b.desde).filter((e) => cantidad >= e.desde).pop().precio
    const piezas = cantidad * p.piezasPorUnidad
    return { productoId, nombre: p.nombre, color, cantidad, unidad: p.unidad, piezasPorUnidad: p.piezasPorUnidad, piezas, precioPieza: precio, subtotal: piezas * precio }
  }
  const pedido = (id, horas, cliente, entrega, items, envio, metodo, estado, estadoPago) => {
    const subtotal = items.reduce((s, i) => s + i.subtotal, 0)
    return {
      id,
      creado: haceHoras(horas),
      cliente,
      entrega,
      items,
      subtotal,
      envio,
      total: subtotal + envio,
      pago: { modo: metodo === 'tarjeta' ? 'pasarela' : 'manual', metodo, estado: estadoPago, comprobante: null, nota: '' },
      estado,
      historial: [{ estado, fecha: haceHoras(horas), nota: 'Pedido de ejemplo' }],
      guia: null,
      visto: true,
      ejemplo: true
    }
  }
  const dir = (calle, colonia, cp, ciudad, estado) => ({ calle, colonia, cp, ciudad, estado, referencias: '' })

  guardarPedidos([
    pedido(
      'CAN-1040', 5,
      { nombre: 'Laura Méndez (ejemplo)', negocio: 'Boutique Ejemplo', telefono: '5500000001', email: '' },
      { tipo: 'nacional', direccion: dir('Av. Ejemplo 45', 'Centro', '91700', 'Veracruz', 'Veracruz'), estimado: '3 a 4 días hábiles' },
      [item('lucia', 'Camel', 12), item('mia', 'Negro', 6)],
      280, 'transferencia', 'en_preparacion', 'pagado'
    ),
    pedido(
      'CAN-1039', 30,
      { nombre: 'Carmen Ruiz (ejemplo)', negocio: '', telefono: '5500000002', email: '' },
      { tipo: 'recoger', direccion: null, estimado: '' },
      [item('noche', 'Dorado', 6), item('moneda', 'Surtido', 1)],
      0, 'efectivo', 'listo_recoger', 'pendiente'
    ),
    pedido(
      'CAN-1038', 72,
      { nombre: 'Sofía Torres (ejemplo)', negocio: 'Accesorios Sofía', telefono: '5500000003', email: '' },
      { tipo: 'local', direccion: dir('Calle Ejemplo 8', 'Narvarte', '03020', 'Ciudad de México', 'Ciudad de México'), estimado: '1 a 2 días hábiles' },
      [item('valentina', 'Vino', 12)],
      150, 'transferencia', 'entregado', 'pagado'
    )
  ])
  guardar('folio', 1040)
  guardar('sembrado', true)
}

sembrar()
