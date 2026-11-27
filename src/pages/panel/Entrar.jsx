import { useState } from 'react'
import { Link } from 'react-router-dom'
import { entrarPanel, getConfig } from '../../lib/store.js'

export default function Entrar() {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const config = getConfig()

  return (
    <div className="entrar">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setError(!entrarPanel(pin))
        }}
      >
        <h1>{config.nombre}</h1>
        <p className="suave">Panel de la tienda</p>
        <input
          type="password"
          inputMode="numeric"
          placeholder="PIN"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoFocus
          aria-label="PIN"
        />
        {error && <p className="alerta">PIN incorrecto</p>}
        <button className="boton boton-primario boton-ancho">Entrar</button>
        <p className="nota">
          Demo: dueña <strong>1234</strong> (todo el panel) · vendedor <strong>5678</strong> (solo vender en tienda). En
          producción cada persona tiene su propio usuario.
        </p>
        <Link to="/" className="boton boton-texto boton-ancho">
          Ir a la tienda
        </Link>
      </form>
    </div>
  )
}
