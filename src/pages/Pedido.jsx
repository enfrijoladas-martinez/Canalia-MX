import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icono from '../components/Icono.jsx'
import { Copiable, Dato, Estado, direccionTexto } from '../components/comunes.jsx'
import { useDatos, getPedido, getConfig, subirComprobante } from '../lib/store.js'
import { dinero, fechaCorta, pasosPedido, METODOS, ENTREGAS } from '../lib/reglas.js'
import { prepararComprobante } from '../lib/archivos.js'
import { avisar } from '../lib/avisos.js'

export default function Pedido() {
  const { id } = useParams()
  const pedido = useDatos(() => getPedido(id))
  const config = useDatos(getConfig)
  const [subiendo, setSubiendo] = useState(false)

  if (!pedido) {
    return (
      <p className="vacio">
        No encontramos ese pedido. <Link to="/pedidos">Mis pedidos</Link>
      </p>
    )
  }

  const banco = config.pagos.transferencia
  const piezas = pedido.items.reduce((s, i) => s + i.piezas, 0)
  const mensaje = encodeURIComponent(
    `Hola, soy ${pedido.cliente.nombre}. Les escribo por mi pedido ${pedido.id} (${dinero(pedido.total)}).`
  )

  async function elegirArchivo(e) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    setSubiendo(true)
    try {
      subirComprobante(pedido.id, await prepararComprobante(archivo))
      avisar('Comprobante enviado. Te avisamos al confirmar tu pago.')
    } catch (err) {
      avisar(err.message, 'error', 5000)
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <div className="pedido">
      <Link to="/pedidos" className="volver">
        <Icono nombre="atras" tam={18} /> Mis pedidos
      </Link>
      <div className="pedido-cabeza">
        <div>
          <h1 className="titulo">Pedido {pedido.id}</h1>
          <p className="suave">
            {fechaCorta(pedido.creado)} · {piezas} piezas
          </p>
        </div>
        <Estado estado={pedido.estado} />
      </div>

      {pedido.estado !== 'cancelado' && (
        <ol className="linea-tiempo">
          {pasosPedido(pedido).map((p) => (
            <li key={p.clave} className={`${p.hecho ? 'hecho' : ''} ${p.actual ? 'actual' : ''}`}>
              <span className="punto">{p.hecho && <Icono nombre="check" tam={12} />}</span>
              {p.texto}
            </li>
          ))}
        </ol>
      )}

      {pedido.estado === 'pendiente_pago' && pedido.pago.metodo === 'transferencia' && (
        <section className="bloque destacado">
          <h2>Paga por transferencia</h2>
          {pedido.pago.estado === 'rechazado' && (
            <p className="alerta">
              No pudimos validar tu comprobante{pedido.pago.nota ? `: ${pedido.pago.nota}` : '.'} Súbelo de nuevo, por favor.
            </p>
          )}
          <p>
            Transfiere <strong>{dinero(pedido.total)}</strong> a esta cuenta y sube tu comprobante:
          </p>
          <Copiable etiqueta="CLABE" valor={banco.clabe.replace(/(\d{3})(\d{3})(\d{11})(\d)/, '$1 $2 $3 $4')} />
          <Copiable etiqueta="Referencia" valor={pedido.id} />
          <div className="copiable">
            <span>Banco</span>
            <strong>{banco.banco}</strong>
          </div>
          <div className="copiable">
            <span>Titular</span>
            <strong>{banco.titular}</strong>
          </div>
          <p className="nota">{banco.nota}</p>
          <label className={`boton boton-primario boton-ancho subir ${subiendo ? 'deshabilitado' : ''}`}>
            <Icono nombre="subir" tam={20} /> {subiendo ? 'Subiendo…' : 'Subir comprobante'}
            <input type="file" accept="image/*,application/pdf" onChange={elegirArchivo} disabled={subiendo} hidden />
          </label>
          <p className="nota centro">Foto, captura de pantalla o PDF</p>
        </section>
      )}

      {pedido.estado === 'pago_en_revision' && (
        <section className="bloque">
          <h2>Comprobante recibido</h2>
          <p>Estamos revisando tu pago. En cuanto lo confirmemos empezamos a preparar tu pedido.</p>
          {pedido.pago.comprobante?.tipo.startsWith('image') && (
            <img className="comprobante-mini" src={pedido.pago.comprobante.datos} alt="Tu comprobante" />
          )}
        </section>
      )}

      {pedido.estado === 'pendiente_pago' && pedido.pago.metodo === 'tarjeta' && (
        <section className="bloque destacado">
          <h2>Pago pendiente</h2>
          <p>Tu pedido está apartado, pero falta el pago con tarjeta.</p>
          <Link className="boton boton-primario boton-ancho" to={`/pago/${pedido.id}`}>
            Pagar {dinero(pedido.total)}
          </Link>
        </section>
      )}

      {pedido.pago.metodo === 'efectivo' && !['entregado', 'cancelado'].includes(pedido.estado) && (
        <section className="bloque destacado">
          <h2>Pagas al recoger</h2>
          <p>
            Lleva <strong>{dinero(pedido.total)}</strong> en efectivo.{' '}
            {pedido.estado === 'listo_recoger' ? '¡Tu pedido ya está listo!' : 'Te avisamos cuando esté listo.'}
          </p>
          <p className="nota">
            {config.contacto.direccion} · {config.contacto.horario}
          </p>
        </section>
      )}

      {pedido.estado === 'listo_recoger' && pedido.pago.metodo !== 'efectivo' && (
        <section className="bloque destacado">
          <h2>¡Listo para recoger!</h2>
          <p>{config.contacto.direccion}</p>
          <p className="nota">{config.contacto.horario}. Menciona tu número de pedido.</p>
        </section>
      )}

      {pedido.guia && (
        <section className="bloque">
          <h2>
            <Icono nombre="camion" /> Envío
          </h2>
          <p>
            {pedido.guia.paqueteria}
            {pedido.guia.numero && (
              <>
                {' '}· Guía <strong>{pedido.guia.numero}</strong>
              </>
            )}
          </p>
        </section>
      )}

      <section className="bloque">
        <h2>Productos</h2>
        {pedido.items.map((i) => (
          <div key={i.productoId + i.color} className="resumen-linea">
            <span>
              {i.cantidad} {i.unidad === 'paquete' ? `paq. (${i.piezas} pzas)` : 'pzas'} · {i.nombre}{' '}
              <small>
                {i.color} · {dinero(i.precioPieza)} c/u
              </small>
            </span>
            <span>{dinero(i.subtotal)}</span>
          </div>
        ))}
        <div className="resumen-linea">
          <span>Envío</span>
          <span>{pedido.envio ? dinero(pedido.envio) : 'Gratis'}</span>
        </div>
        <div className="resumen-linea resumen-total">
          <span>Total</span>
          <span>{dinero(pedido.total)}</span>
        </div>
      </section>

      <section className="bloque datos">
        <Dato etiqueta="Entrega">{ENTREGAS[pedido.entrega.tipo]}</Dato>
        {pedido.entrega.direccion && <Dato etiqueta="Dirección">{direccionTexto(pedido.entrega.direccion)}</Dato>}
        {pedido.entrega.estimado && pedido.entrega.tipo !== 'recoger' && (
          <Dato etiqueta="Tiempo estimado">{pedido.entrega.estimado}</Dato>
        )}
        <Dato etiqueta="Pago">
          {METODOS[pedido.pago.metodo]}
          {pedido.pago.ultimos4 && ` ···· ${pedido.pago.ultimos4}`}
        </Dato>
      </section>

      <a
        className="boton boton-secundario boton-ancho"
        href={`https://wa.me/${config.contacto.whatsapp}?text=${mensaje}`}
        target="_blank"
        rel="noreferrer"
      >
        <Icono nombre="whatsapp" /> Escribir a la tienda
      </a>
    </div>
  )
}
