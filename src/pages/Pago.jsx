import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Icono from '../components/Icono.jsx'
import { useDatos, getPedido, getConfig } from '../lib/store.js'
import { dinero } from '../lib/reglas.js'
import { avisar } from '../lib/avisos.js'
import {
  TARJETAS_PRUEBA,
  validarTarjeta,
  pagarSimulado,
  irAStripe,
  verificarStripe,
  marcarPagadoConTarjeta,
  formatoNumero,
  formatoVence
} from '../lib/pagos.js'

export default function Pago() {
  const { id } = useParams()
  const [parametros] = useSearchParams()
  const navegar = useNavigate()
  const pedido = useDatos(() => getPedido(id))
  const config = useDatos(getConfig)
  const [tarjeta, setTarjeta] = useState({ nombre: pedido?.cliente.nombre || '', numero: '', vence: '', cvc: '' })
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)
  const verificado = useRef(false)
  const sessionId = parametros.get('session_id')

  // Al regresar de Stripe, confirma el pago.
  useEffect(() => {
    if (!sessionId || verificado.current) return
    verificado.current = true
    verificarStripe(sessionId)
      .then((r) => {
        if (r.pagado && r.pedidoId === id) {
          marcarPagadoConTarjeta(id, r.referencia, r.ultimos4)
          avisar('¡Pago aprobado!')
          navegar(`/pedido/${id}`, { replace: true })
        } else {
          setError('Stripe no reporta el pago como completado.')
        }
      })
      .catch((e) => setError(e.message))
  }, [sessionId, id, navegar])

  if (!pedido) {
    return (
      <p className="vacio">
        No encontramos ese pedido. <Link to="/pedidos">Mis pedidos</Link>
      </p>
    )
  }
  if (pedido.pago.estado === 'pagado' || pedido.pago.metodo !== 'tarjeta') {
    return <Navigate to={`/pedido/${id}`} replace />
  }

  async function pagar(e) {
    e.preventDefault()
    const problema = validarTarjeta(tarjeta)
    if (problema) return setError(problema)
    setError('')
    setProcesando(true)
    try {
      await pagarSimulado(pedido, tarjeta)
      avisar('¡Pago aprobado!')
      navegar(`/pedido/${id}`, { replace: true })
    } catch (err) {
      setError(err.message)
      setProcesando(false)
    }
  }

  async function pagarConStripe() {
    setProcesando(true)
    setError('')
    try {
      await irAStripe(pedido)
    } catch (err) {
      setError(err.message)
      setProcesando(false)
    }
  }

  const proveedor = config.pagos.pasarela.proveedor

  return (
    <div className="pago">
      <div className="banda-prueba">MODO PRUEBA · no se hace ningún cargo real</div>
      <h1 className="titulo">Pagar pedido {pedido.id}</h1>
      <p className="pago-total">
        {dinero(pedido.total)} <small>MXN</small>
      </p>

      {proveedor === 'stripe' ? (
        <section className="bloque">
          <p>Te llevamos a la página segura de Stripe para terminar el pago.</p>
          {sessionId && !error && <p className="nota">Verificando pago…</p>}
          <button className="boton boton-primario boton-ancho" onClick={pagarConStripe} disabled={procesando}>
            {procesando ? 'Conectando…' : 'Pagar con Stripe'}
          </button>
          {error && <p className="alerta">{error}</p>}
        </section>
      ) : (
        <form className="bloque tarjeta-form" onSubmit={pagar} noValidate>
          <label className="campo">
            <span>Nombre en la tarjeta</span>
            <input value={tarjeta.nombre} onChange={(e) => setTarjeta({ ...tarjeta, nombre: e.target.value })} autoComplete="off" />
          </label>
          <label className="campo">
            <span>Número de tarjeta</span>
            <input
              value={tarjeta.numero}
              onChange={(e) => setTarjeta({ ...tarjeta, numero: formatoNumero(e.target.value) })}
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              autoComplete="off"
            />
          </label>
          <div className="dos">
            <label className="campo">
              <span>Vence (MM/AA)</span>
              <input
                value={tarjeta.vence}
                onChange={(e) => setTarjeta({ ...tarjeta, vence: formatoVence(e.target.value) })}
                inputMode="numeric"
                placeholder="12/30"
                autoComplete="off"
              />
            </label>
            <label className="campo">
              <span>CVC</span>
              <input
                value={tarjeta.cvc}
                onChange={(e) => setTarjeta({ ...tarjeta, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                inputMode="numeric"
                placeholder="123"
                autoComplete="off"
              />
            </label>
          </div>
          {error && <p className="alerta">{error}</p>}
          <button className="boton boton-primario boton-ancho" disabled={procesando}>
            {procesando ? 'Procesando…' : `Pagar ${dinero(pedido.total)}`}
          </button>
          <details className="pruebas">
            <summary>Tarjetas de prueba</summary>
            <ul>
              {TARJETAS_PRUEBA.map((t) => (
                <li key={t.numero}>
                  <button
                    type="button"
                    className="boton-texto"
                    onClick={() => setTarjeta({ ...tarjeta, numero: t.numero, vence: '12/30', cvc: '123' })}
                  >
                    {t.numero}
                  </button>{' '}
                  · {t.resultado}
                </li>
              ))}
            </ul>
            <p className="nota">Cualquier fecha futura y cualquier CVC.</p>
          </details>
        </form>
      )}

      <p className="nota centro">
        <Icono nombre="check" tam={14} /> Tu pedido ya quedó registrado. Si pagas después, lo encuentras en{' '}
        <Link to="/pedidos">Mis pedidos</Link>.
      </p>
    </div>
  )
}
