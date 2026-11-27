// Pagos con tarjeta. "simulado" funciona sin cuenta (para enseñar la demo);
// "stripe" necesita un pequeño servidor que cree la sesión de pago (no incluido aún).
import { actualizarPedido } from './store.js'

export const TARJETAS_PRUEBA = [
  { numero: '4242 4242 4242 4242', resultado: 'Aprobada' },
  { numero: '4000 0000 0000 0002', resultado: 'Rechazada' },
  { numero: '4000 0000 0000 9995', resultado: 'Fondos insuficientes' }
]

const ERRORES = {
  '4000000000000002': 'El banco rechazó la tarjeta. Prueba con otra.',
  '4000000000009995': 'Fondos insuficientes.'
}

function luhn(numero) {
  let suma = 0
  for (let i = 0; i < numero.length; i++) {
    let d = +numero[numero.length - 1 - i]
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2
    suma += d
  }
  return suma % 10 === 0
}

export function validarTarjeta({ numero, vence, cvc, nombre }) {
  const n = numero.replace(/\D/g, '')
  const [mes, anio] = vence.split('/').map((x) => parseInt(x, 10))
  if (nombre.trim().length < 3) return 'Escribe el nombre como aparece en la tarjeta'
  if (n.length < 15 || !luhn(n)) return 'Número de tarjeta no válido'
  if (!mes || mes > 12 || !anio || new Date(2000 + anio, mes) <= new Date()) return 'Fecha de vencimiento no válida'
  if (!/^\d{3,4}$/.test(cvc)) return 'CVC no válido'
  return null
}

export function marcarPagadoConTarjeta(pedidoId, referencia, ultimos4) {
  return actualizarPedido(
    pedidoId,
    (p) => ({ estado: 'en_preparacion', pago: { ...p.pago, estado: 'pagado', referencia, ultimos4 }, visto: false }),
    'Pago con tarjeta aprobado'
  )
}

export async function pagarSimulado(pedido, tarjeta) {
  await new Promise((r) => setTimeout(r, 1200))
  const n = tarjeta.numero.replace(/\D/g, '')
  if (ERRORES[n]) throw new Error(ERRORES[n])
  return marcarPagadoConTarjeta(pedido.id, 'sim_' + Math.random().toString(36).slice(2, 10), n.slice(-4))
}

export async function irAStripe(pedido) {
  const r = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      pedidoId: pedido.id,
      email: pedido.cliente.email || undefined,
      lineas: [
        ...pedido.items.map((i) => ({ nombre: `${i.nombre} (${i.color})`, cantidad: i.piezas, precio: i.precioPieza })),
        ...(pedido.envio ? [{ nombre: 'Envío', cantidad: 1, precio: pedido.envio }] : [])
      ],
      origen: window.location.origin
    })
  })
  const datos = await r.json().catch(() => ({}))
  if (!r.ok || !datos.url) throw new Error(datos.error || 'No se pudo conectar con Stripe.')
  window.location.href = datos.url
}

export async function verificarStripe(sessionId) {
  const r = await fetch(`/api/stripe/sesion?id=${encodeURIComponent(sessionId)}`)
  const datos = await r.json()
  if (!r.ok) throw new Error(datos.error || 'No se pudo verificar el pago')
  return datos
}

export const formatoNumero = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
export const formatoVence = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}
