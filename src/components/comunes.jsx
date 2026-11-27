import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icono from './Icono.jsx'
import { escucharAvisos, avisar } from '../lib/avisos.js'
import { ESTADOS } from '../lib/reglas.js'

// Regresa al inicio de la página al cambiar de pantalla.
export function SubirAlCambiar() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function Avisos() {
  const [lista, setLista] = useState([])
  useEffect(
    () =>
      escucharAvisos((aviso, duracion) => {
        setLista((l) => [...l, aviso])
        setTimeout(() => setLista((l) => l.filter((a) => a.id !== aviso.id)), duracion)
      }),
    []
  )
  return (
    <div className="avisos" role="status" aria-live="polite">
      {lista.map((a) => (
        <div key={a.id} className={`aviso aviso-${a.tipo}`}>
          {a.texto}
        </div>
      ))}
    </div>
  )
}

export function Cantidad({ valor, min = 0, max = Infinity, onChange }) {
  const fijar = (n) => onChange(Math.min(max, Math.max(min, Number.isFinite(n) ? n : min)))
  return (
    <div className="cantidad">
      <button type="button" onClick={() => fijar(valor - 1)} disabled={valor <= min} aria-label="Menos">
        <Icono nombre="menos" tam={18} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        value={valor}
        min={min}
        max={max}
        onChange={(e) => fijar(parseInt(e.target.value, 10))}
        aria-label="Cantidad"
      />
      <button type="button" onClick={() => fijar(valor + 1)} disabled={valor >= max} aria-label="Más">
        <Icono nombre="mas" tam={18} />
      </button>
    </div>
  )
}

export function Estado({ estado }) {
  const e = ESTADOS[estado] || { texto: estado, tono: 'gris' }
  return <span className={`estado estado-${e.tono}`}>{e.texto}</span>
}

export function Copiable({ etiqueta, valor }) {
  const copiar = () =>
    navigator.clipboard
      ?.writeText(valor.replace(/\s/g, ''))
      .then(() => avisar(`${etiqueta} copiada`))
      .catch(() => avisar('No se pudo copiar. Selecciona el texto y cópialo.', 'error'))
  return (
    <div className="copiable">
      <span>{etiqueta}</span>
      <strong>{valor}</strong>
      <button type="button" className="boton-icono" aria-label={`Copiar ${etiqueta}`} onClick={copiar}>
        <Icono nombre="copiar" tam={18} />
      </button>
    </div>
  )
}

export function Dato({ etiqueta, children }) {
  return (
    <div>
      <span>{etiqueta}</span>
      <strong>{children}</strong>
    </div>
  )
}

export function direccionTexto(d, conReferencias = false) {
  if (!d) return ''
  const base = `${d.calle}, ${d.colonia}, CP ${d.cp}, ${d.ciudad}, ${d.estado}`
  return conReferencias && d.referencias ? `${base} (${d.referencias})` : base
}
