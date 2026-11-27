// Mensajes cortos que aparecen abajo de la pantalla ("Agregado al carrito", etc.).
const oyentes = new Set()
let siguienteId = 1

export function avisar(texto, tipo = 'ok', duracion = 3500) {
  const aviso = { id: siguienteId++, texto, tipo }
  oyentes.forEach((fn) => fn(aviso, duracion))
}

export function escucharAvisos(fn) {
  oyentes.add(fn)
  return () => oyentes.delete(fn)
}

// Campanita para el panel cuando llega un pedido o un comprobante.
export function sonarCampana() {
  try {
    const ctx = new AudioContext()
    ;[880, 1320].forEach((frecuencia, i) => {
      const osc = ctx.createOscillator()
      const vol = ctx.createGain()
      osc.frequency.value = frecuencia
      vol.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.15)
      vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.3)
      osc.connect(vol).connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.15)
      osc.stop(ctx.currentTime + i * 0.15 + 0.3)
    })
  } catch {
    // Sin audio disponible: no pasa nada.
  }
}
