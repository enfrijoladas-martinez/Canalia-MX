import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icono from '../../components/Icono.jsx'
import { Dato, Estado, direccionTexto } from '../../components/comunes.jsx'
import { useDatos, getPedido, getConfig, actualizarPedido, marcarVisto } from '../../lib/store.js'
import { dinero, fechaCorta, accionesPedido, ESTADOS, METODOS, ENTREGAS } from '../../lib/reglas.js'
import { avisar } from '../../lib/avisos.js'

// Lo que se le dice al cliente por WhatsApp según el estado.
const MENSAJE_ESTADO = {
  en_preparacion: 'ya confirmamos tu pago y estamos preparando tu pedido',
  enviado: 'tu pedido ya va en camino',
  listo_recoger: 'tu pedido ya está listo para recoger',
  entregado: 'tu pedido fue entregado. ¡Gracias por tu compra!',
  pendiente_pago: 'tu pedido está pendiente de pago',
  cancelado: 'tu pedido fue cancelado'
}

const ESTADO_PAGO = { pendiente: 'Pendiente', en_revision: 'Por revisar', pagado: 'Pagado', rechazado: 'Comprobante rechazado' }

export default function PedidoPanel() {
  const { id } = useParams()
  const pedido = useDatos(() => getPedido(id))
  const config = useDatos(getConfig)
  const [ventana, setVentana] = useState(null) // 'comprobante' | 'enviar' | 'rechazar' | 'cancelar'
  const [guia, setGuia] = useState({ paqueteria: '', numero: '' })
  const [motivo, setMotivo] = useState('')

  useEffect(() => {
    if (pedido && !pedido.visto) marcarVisto(pedido.id)
  }, [pedido])

  if (!pedido) {
    return (
      <p className="vacio">
        Pedido no encontrado. <Link to="/panel">Volver</Link>
      </p>
    )
  }

  const pago = (cambios) => ({ ...pedido.pago, ...cambios })

  function accion(clave) {
    switch (clave) {
      case 'confirmar_pago':
        actualizarPedido(pedido.id, { estado: 'en_preparacion', pago: pago({ estado: 'pagado' }) }, 'Pago confirmado por la tienda')
        avisar('Pago confirmado. El pedido pasó a preparación.')
        break
      case 'rechazar_pago':
        setMotivo('')
        setVentana('rechazar')
        break
      case 'preparar':
        actualizarPedido(pedido.id, { estado: 'en_preparacion' })
        break
      case 'listo_recoger':
        actualizarPedido(pedido.id, { estado: 'listo_recoger' })
        avisar('Marcado como listo para recoger')
        break
      case 'enviar':
        setGuia({ paqueteria: pedido.entrega.tipo === 'local' ? 'Mensajería local' : '', numero: '' })
        setVentana('enviar')
        break
      case 'entregar':
        actualizarPedido(pedido.id, { estado: 'entregado', pago: pago({ estado: 'pagado' }) })
        avisar('Pedido entregado')
        break
      case 'cancelar':
        setMotivo('')
        setVentana('cancelar')
        break
    }
  }

  const piezas = pedido.items.reduce((s, i) => s + i.piezas, 0)
  const telefono = pedido.cliente.telefono.length === 10 ? '52' + pedido.cliente.telefono : pedido.cliente.telefono
  const textoWhatsApp = encodeURIComponent(
    `Hola ${pedido.cliente.nombre.split(' ')[0]}, te escribimos de ${config.nombre}: ${
      MENSAJE_ESTADO[pedido.estado] || 'te compartimos el estado de tu pedido'
    } (pedido ${pedido.id}).${pedido.guia?.numero ? ` Guía ${pedido.guia.paqueteria}: ${pedido.guia.numero}.` : ''}`
  )

  return (
    <div className="pedido">
      <Link to="/panel" className="volver">
        <Icono nombre="atras" tam={18} /> Pedidos
      </Link>
      <div className="pedido-cabeza">
        <div>
          <h1 className="titulo">{pedido.id}</h1>
          <p className="suave">
            {fechaCorta(pedido.creado)} · {piezas} piezas · {dinero(pedido.total)}
          </p>
        </div>
        <Estado estado={pedido.estado} />
      </div>
      {pedido.ejemplo && <p className="nota">Pedido de ejemplo precargado para la demo.</p>}

      <div className="acciones">
        {accionesPedido(pedido).map(([clave, texto, estilo]) => (
          <button key={clave} className={`boton boton-${estilo}`} onClick={() => accion(clave)}>
            {texto}
          </button>
        ))}
      </div>

      <section className="bloque">
        <h2>Pago</h2>
        <div className="datos">
          <Dato etiqueta="Método">
            {METODOS[pedido.pago.metodo]}
            {pedido.pago.ultimos4 && ` ···· ${pedido.pago.ultimos4}`}
          </Dato>
          <Dato etiqueta="Estado del pago">{ESTADO_PAGO[pedido.pago.estado]}</Dato>
          {pedido.pago.referencia && <Dato etiqueta="Referencia">{pedido.pago.referencia}</Dato>}
        </div>
        {pedido.pago.comprobante && (
          <button className="comprobante" onClick={() => setVentana('comprobante')}>
            {pedido.pago.comprobante.tipo.startsWith('image') ? (
              <img src={pedido.pago.comprobante.datos} alt="Comprobante" />
            ) : (
              <Icono nombre="pedidos" tam={36} />
            )}
            <span>
              <Icono nombre="ojo" tam={16} /> Ver comprobante · {fechaCorta(pedido.pago.comprobante.subido)}
            </span>
          </button>
        )}
      </section>

      <section className="bloque">
        <h2>Cliente</h2>
        <div className="datos">
          <Dato etiqueta="Nombre">{pedido.cliente.nombre}</Dato>
          {pedido.cliente.negocio && <Dato etiqueta="Negocio">{pedido.cliente.negocio}</Dato>}
          {pedido.cliente.telefono && <Dato etiqueta="WhatsApp">{pedido.cliente.telefono}</Dato>}
          {pedido.vendedor && <Dato etiqueta="Registró">{pedido.vendedor === 'duena' ? 'Dueña' : 'Vendedor'}</Dato>}
          {pedido.cliente.email && <Dato etiqueta="Correo">{pedido.cliente.email}</Dato>}
          {pedido.cliente.factura && <Dato etiqueta="Factura">RFC {pedido.cliente.rfc}</Dato>}
        </div>
        {pedido.cliente.telefono && pedido.canal !== 'tienda' && (
          <a
            className="boton boton-secundario boton-ancho"
            href={`https://wa.me/${telefono}?text=${textoWhatsApp}`}
            target="_blank"
            rel="noreferrer"
          >
            <Icono nombre="whatsapp" /> Avisar al cliente por WhatsApp
          </a>
        )}
      </section>

      <section className="bloque">
        <h2>Entrega</h2>
        <div className="datos">
          <Dato etiqueta="Tipo">{ENTREGAS[pedido.entrega.tipo]}</Dato>
          {pedido.entrega.direccion && <Dato etiqueta="Dirección">{direccionTexto(pedido.entrega.direccion, true)}</Dato>}
          {pedido.guia && (
            <Dato etiqueta="Guía">
              {pedido.guia.paqueteria} {pedido.guia.numero}
            </Dato>
          )}
        </div>
      </section>

      <section className="bloque">
        <h2>Productos para surtir</h2>
        {pedido.items.map((i) => (
          <div key={i.productoId + i.color} className="resumen-linea">
            <span>
              <strong>
                {i.cantidad} {i.unidad === 'paquete' ? `paq. (${i.piezas} pzas)` : 'pzas'}
              </strong>{' '}
              · {i.nombre} · {i.color}
            </span>
            <span>{dinero(i.subtotal)}</span>
          </div>
        ))}
        <div className="resumen-linea">
          <span>Envío</span>
          <span>{dinero(pedido.envio)}</span>
        </div>
        <div className="resumen-linea resumen-total">
          <span>Total</span>
          <span>{dinero(pedido.total)}</span>
        </div>
      </section>

      <section className="bloque">
        <h2>Historial</h2>
        <ul className="historial">
          {[...pedido.historial].reverse().map((h, i) => (
            <li key={i}>
              <span className="suave">{fechaCorta(h.fecha)}</span> {ESTADOS[h.estado]?.texto}
              {h.nota && ` · ${h.nota}`}
            </li>
          ))}
        </ul>
      </section>

      {ventana && (
        <div className="modal" onClick={() => setVentana(null)}>
          <div className="modal-caja" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            {ventana === 'comprobante' && (
              <>
                <h2>Comprobante de {pedido.id}</h2>
                <p>
                  Monto esperado: <strong>{dinero(pedido.total)}</strong> · Referencia {pedido.id}
                </p>
                {pedido.pago.comprobante.tipo.startsWith('image') ? (
                  <img className="comprobante-grande" src={pedido.pago.comprobante.datos} alt="Comprobante" />
                ) : (
                  <a className="boton boton-secundario" href={pedido.pago.comprobante.datos} download={pedido.pago.comprobante.nombre}>
                    Descargar PDF
                  </a>
                )}
                {pedido.estado === 'pago_en_revision' && (
                  <div className="acciones">
                    <button
                      className="boton boton-primario"
                      onClick={() => {
                        accion('confirmar_pago')
                        setVentana(null)
                      }}
                    >
                      Confirmar pago
                    </button>
                    <button className="boton boton-peligro" onClick={() => accion('rechazar_pago')}>
                      Rechazar
                    </button>
                  </div>
                )}
              </>
            )}

            {ventana === 'enviar' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  actualizarPedido(pedido.id, { estado: 'enviado', guia: { ...guia } }, guia.numero ? `Guía ${guia.paqueteria} ${guia.numero}` : '')
                  avisar('Pedido marcado como enviado')
                  setVentana(null)
                }}
              >
                <h2>Datos del envío</h2>
                <label className="campo">
                  <span>Paquetería</span>
                  <input
                    value={guia.paqueteria}
                    onChange={(e) => setGuia({ ...guia, paqueteria: e.target.value })}
                    placeholder="Estafeta, DHL, FedEx…"
                    required
                  />
                </label>
                <label className="campo">
                  <span>
                    Número de guía {pedido.entrega.tipo === 'local' && <small>(opcional)</small>}
                  </span>
                  <input
                    value={guia.numero}
                    onChange={(e) => setGuia({ ...guia, numero: e.target.value })}
                    required={pedido.entrega.tipo === 'nacional'}
                  />
                </label>
                <div className="acciones">
                  <button className="boton boton-primario">Marcar enviado</button>
                  <button type="button" className="boton boton-texto" onClick={() => setVentana(null)}>
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {(ventana === 'rechazar' || ventana === 'cancelar') && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (ventana === 'rechazar') {
                    actualizarPedido(
                      pedido.id,
                      { estado: 'pendiente_pago', pago: { ...pedido.pago, estado: 'rechazado', nota: motivo } },
                      `Comprobante rechazado${motivo ? ': ' + motivo : ''}`
                    )
                    avisar('Comprobante rechazado. El cliente verá el motivo.', 'error')
                  } else {
                    actualizarPedido(pedido.id, { estado: 'cancelado' }, motivo || 'Cancelado por la tienda')
                    avisar('Pedido cancelado. Las piezas regresaron al stock.', 'error')
                  }
                  setVentana(null)
                }}
              >
                <h2>{ventana === 'rechazar' ? 'Rechazar comprobante' : `Cancelar ${pedido.id}`}</h2>
                <label className="campo">
                  <span>Motivo {ventana === 'cancelar' && <small>(opcional)</small>}</span>
                  <input
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    autoFocus
                    placeholder={ventana === 'rechazar' ? 'El monto no coincide, imagen ilegible…' : ''}
                    required={ventana === 'rechazar'}
                  />
                </label>
                <div className="acciones">
                  <button className="boton boton-peligro">{ventana === 'rechazar' ? 'Rechazar' : 'Cancelar pedido'}</button>
                  <button type="button" className="boton boton-texto" onClick={() => setVentana(null)}>
                    Volver
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
