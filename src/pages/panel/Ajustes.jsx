import { useState } from 'react'
import { useDatos, getConfig, guardarAjustes, reiniciarDemo } from '../../lib/store.js'
import { dinero } from '../../lib/reglas.js'
import { avisar } from '../../lib/avisos.js'
import { Dato } from '../../components/comunes.jsx'

const VERSIONES = [
  [
    'manual',
    'Sin pasarela',
    'El pedido queda pendiente de pago, el cliente transfiere y sube su comprobante, y la tienda confirma. En tienda también puede pagar en efectivo.'
  ],
  [
    'pasarela',
    'Con pasarela de pago',
    'El cliente paga con tarjeta dentro de la app y el pedido se confirma solo (Stripe o Mercado Pago).'
  ]
]

export default function Ajustes() {
  const config = useDatos(getConfig)
  const [permiso, setPermiso] = useState(() => ('Notification' in window ? Notification.permission : 'no-soportado'))
  const [confirmarReinicio, setConfirmarReinicio] = useState(false)
  const banco = config.pagos.transferencia
  const costosNacionales = Object.values(config.envios.nacional.regiones).map((r) => r.costo)

  return (
    <>
      <h1 className="titulo">Ajustes</h1>

      <section className="bloque">
        <h2>Versión de cobro</h2>
        <p className="nota">
          Son las dos versiones que se pueden contratar. Aquí se cambia para enseñarlas; en la instalación del cliente se fija en{' '}
          <code>marca.json → pagos.modo</code>.
        </p>
        <div className="opciones">
          {VERSIONES.map(([modo, titulo, texto]) => (
            <label key={modo} className={`opcion ${config.pagos.modo === modo ? 'activa' : ''}`}>
              <input
                type="radio"
                name="modo"
                checked={config.pagos.modo === modo}
                onChange={() => {
                  guardarAjustes({ modoPago: modo })
                  avisar(`Versión cambiada: ${titulo}`)
                }}
              />
              <span className="opcion-texto">
                <strong>{titulo}</strong>
                <small>{texto}</small>
              </span>
            </label>
          ))}
        </div>
        {config.pagos.modo === 'pasarela' && (
          <label className="campo">
            <span>Proveedor de la pasarela</span>
            <select value={config.pagos.pasarela.proveedor} onChange={(e) => guardarAjustes({ proveedor: e.target.value })}>
              <option value="simulado">Checkout de prueba integrado (sin cuenta)</option>
              <option value="stripe">Stripe en modo prueba (necesita servidor)</option>
            </select>
          </label>
        )}
      </section>

      <section className="bloque">
        <h2>Datos para transferencia</h2>
        <div className="datos">
          <Dato etiqueta="Banco">{banco.banco}</Dato>
          <Dato etiqueta="Titular">{banco.titular}</Dato>
          <Dato etiqueta="CLABE">{banco.clabe}</Dato>
        </div>
        <p className="nota">
          Son datos de ejemplo. Se cambian en <code>src/config/marca.json</code>.
        </p>
      </section>

      <section className="bloque">
        <h2>Reglas de mayoreo y envío</h2>
        <div className="datos">
          <Dato etiqueta="Pedido mínimo">{dinero(config.mayoreo.pedidoMinimo)}</Dato>
          <Dato etiqueta="Envío local">
            {dinero(config.envios.local.costo)} · gratis desde {dinero(config.envios.local.gratisDesde)}
          </Dato>
          <Dato etiqueta="Envío nacional">
            {dinero(Math.min(...costosNacionales))} a {dinero(Math.max(...costosNacionales))} según el estado · gratis desde{' '}
            {dinero(config.envios.nacional.gratisDesde)}
          </Dato>
        </div>
      </section>

      <section className="bloque">
        <h2>Avisos de pedidos nuevos</h2>
        <p className="nota">
          Con el panel abierto suena una campanita y aparece un aviso cuando llega un pedido o un comprobante. Si das permiso,
          también llegan como notificación del sistema.
        </p>
        {permiso === 'granted' ? (
          <p>✅ Notificaciones activadas</p>
        ) : permiso === 'no-soportado' ? (
          <p className="nota">Este navegador no soporta notificaciones.</p>
        ) : (
          <button className="boton boton-secundario" onClick={() => Notification.requestPermission().then(setPermiso)}>
            Activar notificaciones
          </button>
        )}
      </section>

      <section className="bloque">
        <h2>Demo</h2>
        <p className="nota">
          Borra los pedidos, el carrito y los cambios de productos de este navegador y vuelve a cargar los datos de ejemplo.
        </p>
        {confirmarReinicio ? (
          <div className="acciones">
            <button
              className="boton boton-peligro"
              onClick={() => {
                reiniciarDemo()
                setConfirmarReinicio(false)
                avisar('Demo reiniciada')
              }}
            >
              Sí, reiniciar
            </button>
            <button className="boton boton-texto" onClick={() => setConfirmarReinicio(false)}>
              Cancelar
            </button>
          </div>
        ) : (
          <button className="boton boton-peligro-suave" onClick={() => setConfirmarReinicio(true)}>
            Reiniciar datos de la demo
          </button>
        )}
      </section>
    </>
  )
}
