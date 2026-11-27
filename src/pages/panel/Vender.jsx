import { useState } from 'react'
import Arte from '../../components/Arte.jsx'
import Icono from '../../components/Icono.jsx'
import { Cantidad } from '../../components/comunes.jsx'
import { useDatos, getProductos, crearVentaTienda, ventasTiendaDeHoy } from '../../lib/store.js'
import { dinero, precioTienda, unidadTexto, METODOS } from '../../lib/reglas.js'
import { avisar } from '../../lib/avisos.js'

// Venta en la tienda física desde celular, tablet o laptop.
// Descuenta del mismo inventario que la tienda en línea.

const METODOS_TIENDA = [
  ['efectivo_tienda', 'Efectivo', 'efectivo'],
  ['terminal', 'Tarjeta', 'tarjeta'],
  ['transferencia_tienda', 'Transferencia', 'banco']
]

export default function Vender() {
  const productos = useDatos(() => getProductos().filter((p) => p.activo))
  const ventasHoy = useDatos(ventasTiendaDeHoy)
  const [busqueda, setBusqueda] = useState('')
  const [tipoPrecio, setTipoPrecio] = useState('menudeo')
  const [ticket, setTicket] = useState([]) // { productoId, color, cantidad }
  const [eligiendo, setEligiendo] = useState(null) // { producto, color, cantidad }
  const [metodo, setMetodo] = useState('efectivo_tienda')
  const [recibido, setRecibido] = useState('')
  const [cliente, setCliente] = useState({ nombre: '', telefono: '' })
  const [ultima, setUltima] = useState(null)

  const enTicket = (id) => ticket.filter((l) => l.productoId === id).reduce((s, l) => s + l.cantidad, 0)

  // Calcula precio y subtotal de cada línea (el precio de mayoreo usa el total del modelo).
  const lineas = ticket
    .map((l) => {
      const producto = productos.find((p) => p.id === l.productoId)
      if (!producto) return null
      const precioPieza = precioTienda(producto, enTicket(l.productoId), tipoPrecio)
      const piezas = l.cantidad * producto.piezasPorUnidad
      return { ...l, producto, precioPieza, piezas, subtotal: piezas * precioPieza }
    })
    .filter(Boolean)
  const total = lineas.reduce((s, l) => s + l.subtotal, 0)
  const piezas = lineas.reduce((s, l) => s + l.piezas, 0)
  const recibidoNum = Number(recibido) || 0
  const cambio = metodo === 'efectivo_tienda' && recibidoNum > 0 ? recibidoNum - total : null

  const visibles = productos.filter((p) => p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()))

  function abrir(producto) {
    const libres = producto.stock - enTicket(producto.id)
    if (libres <= 0) return avisar(producto.stock === 0 ? 'Este modelo está agotado' : 'Ya está todo el stock en el ticket', 'error')
    setEligiendo({ producto, color: producto.colores[0].nombre, cantidad: 1 })
  }

  function agregar() {
    const { producto, color, cantidad } = eligiendo
    setTicket((t) => {
      const existe = t.find((l) => l.productoId === producto.id && l.color === color)
      return existe
        ? t.map((l) => (l === existe ? { ...l, cantidad: l.cantidad + cantidad } : l))
        : [...t, { productoId: producto.id, color, cantidad }]
    })
    setEligiendo(null)
  }

  function cambiar(linea, cantidad) {
    setTicket((t) =>
      cantidad <= 0
        ? t.filter((l) => !(l.productoId === linea.productoId && l.color === linea.color))
        : t.map((l) => (l.productoId === linea.productoId && l.color === linea.color ? { ...l, cantidad } : l))
    )
  }

  function cobrar() {
    if (!lineas.length) return
    if (cambio !== null && cambio < 0) return avisar('El efectivo recibido no alcanza para el total', 'error')
    const venta = crearVentaTienda({
      items: lineas.map((l) => ({
        productoId: l.productoId,
        nombre: l.producto.nombre,
        color: l.color,
        cantidad: l.cantidad,
        unidad: l.producto.unidad,
        piezasPorUnidad: l.producto.piezasPorUnidad,
        piezas: l.piezas,
        precioPieza: l.precioPieza,
        subtotal: l.subtotal
      })),
      total,
      metodo,
      cliente,
      recibido: metodo === 'efectivo_tienda' ? recibidoNum || null : null
    })
    setUltima({ venta, cambio })
    setTicket([])
    setRecibido('')
    setCliente({ nombre: '', telefono: '' })
    avisar(`Venta ${venta.id} registrada · inventario actualizado`)
  }

  const corte = METODOS_TIENDA.map(([clave, texto]) => ({
    texto,
    total: ventasHoy.filter((v) => v.pago.metodo === clave).reduce((s, v) => s + v.total, 0)
  }))

  if (ultima) {
    const { venta } = ultima
    const tel = venta.cliente.telefono
    const texto = encodeURIComponent(
      `Gracias por tu compra en Canalia. Ticket ${venta.id}:\n` +
        venta.items.map((i) => `${i.cantidad} × ${i.nombre} (${i.color}) ${dinero(i.subtotal)}`).join('\n') +
        `\nTotal: ${dinero(venta.total)} · ${METODOS[venta.pago.metodo]}`
    )
    return (
      <div className="pedido">
        <section className="bloque destacado centro venta-lista">
          <span className="venta-check">
            <Icono nombre="check" tam={34} />
          </span>
          <h1 className="titulo">Venta {venta.id}</h1>
          <p className="pago-total">{dinero(venta.total)}</p>
          <p>
            {METODOS[venta.pago.metodo]}
            {ultima.cambio !== null && ultima.cambio >= 0 && (
              <>
                {' '}
                · Cambio: <strong>{dinero(ultima.cambio)}</strong>
              </>
            )}
          </p>
          <p className="nota">El inventario ya se descontó y la tienda en línea muestra las existencias nuevas.</p>
          {tel.length === 10 && (
            <a className="boton boton-secundario boton-ancho" href={`https://wa.me/52${tel}?text=${texto}`} target="_blank" rel="noreferrer">
              <Icono nombre="whatsapp" /> Mandar ticket por WhatsApp
            </a>
          )}
          <button className="boton boton-primario boton-ancho" onClick={() => setUltima(null)}>
            Nueva venta
          </button>
        </section>
      </div>
    )
  }

  return (
    <div className="vender">
      <div className="fila-titulo">
        <h1 className="titulo">Vender en tienda</h1>
      </div>

      <div className="vender-columnas">
        <div>
          <div className="chips" role="group" aria-label="Tipo de precio">
            <button className={`chip ${tipoPrecio === 'menudeo' ? 'activo' : ''}`} onClick={() => setTipoPrecio('menudeo')}>
              Precio al público
            </button>
            <button className={`chip ${tipoPrecio === 'mayoreo' ? 'activo' : ''}`} onClick={() => setTipoPrecio('mayoreo')}>
              Precio de mayoreo
            </button>
          </div>
          <input
            className="buscar"
            type="search"
            placeholder="Buscar modelo…"
            aria-label="Buscar modelo"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <div className="rejilla-venta">
            {visibles.map((p) => {
              const libres = p.stock - enTicket(p.id)
              return (
                <button key={p.id} className={`ficha-venta ${libres <= 0 ? 'sin-stock' : ''}`} onClick={() => abrir(p)}>
                  <span className="ficha-arte">
                    <Arte producto={p} />
                  </span>
                  <strong>{p.nombre}</strong>
                  <span className="suave">
                    {dinero(precioTienda(p, Math.max(1, enTicket(p.id)), tipoPrecio))} c/pieza
                  </span>
                  <span className={libres === 0 ? 'stock-cero' : libres <= 10 ? 'stock-bajo' : 'stock-ok'}>
                    {libres === 0 ? 'Sin existencias' : `${libres} disponibles`}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {lineas.length > 0 && (
          <a href="#ticket" className="ticket-flotante">
            Ver ticket · {piezas} {piezas === 1 ? 'pieza' : 'piezas'} · <strong>{dinero(total)}</strong>
          </a>
        )}

        <aside className="ticket resumen" aria-label="Ticket" id="ticket">
          <h2>Ticket</h2>
          {!lineas.length && <p className="nota">Toca un modelo para agregarlo.</p>}
          {lineas.map((l) => (
            <div key={l.productoId + l.color} className="ticket-linea">
              <div>
                <strong>{l.producto.nombre}</strong>
                <span className="suave">
                  {l.color} · {dinero(l.precioPieza)} c/pieza
                  {l.producto.unidad === 'paquete' && ` · paq. de ${l.producto.piezasPorUnidad}`}
                </span>
              </div>
              <div className="ticket-acciones">
                <Cantidad
                  valor={l.cantidad}
                  min={0}
                  max={l.producto.stock - (enTicket(l.productoId) - l.cantidad)}
                  onChange={(n) => cambiar(l, n)}
                />
                <strong>{dinero(l.subtotal)}</strong>
              </div>
            </div>
          ))}

          {lineas.length > 0 && (
            <>
              <div className="resumen-total">
                <span>Total ({piezas} piezas)</span>
                <span>{dinero(total)}</span>
              </div>

              <div className="metodos-tienda" role="radiogroup" aria-label="Forma de pago">
                {METODOS_TIENDA.map(([clave, texto, icono]) => (
                  <button
                    key={clave}
                    role="radio"
                    aria-checked={metodo === clave}
                    className={`opcion ${metodo === clave ? 'activa' : ''}`}
                    onClick={() => setMetodo(clave)}
                  >
                    <Icono nombre={icono} /> {texto}
                  </button>
                ))}
              </div>

              {metodo === 'efectivo_tienda' && (
                <label className="campo">
                  <span>
                    Recibido <small>(opcional, para calcular el cambio)</small>
                  </span>
                  <input type="number" inputMode="numeric" min="0" value={recibido} onChange={(e) => setRecibido(e.target.value)} />
                  {cambio !== null && (
                    <em className={cambio < 0 ? '' : 'cambio-ok'}>{cambio < 0 ? `Faltan ${dinero(-cambio)}` : `Cambio: ${dinero(cambio)}`}</em>
                  )}
                </label>
              )}
              {metodo === 'terminal' && <p className="nota">Cobra en la terminal y confirma aquí cuando se apruebe.</p>}
              {metodo === 'transferencia_tienda' && <p className="nota">Confirma cuando veas el depósito en la cuenta.</p>}

              <div className="dos">
                <label className="campo">
                  <span>
                    Cliente <small>(opcional)</small>
                  </span>
                  <input value={cliente.nombre} onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })} />
                </label>
                <label className="campo">
                  <span>
                    WhatsApp <small>(opcional)</small>
                  </span>
                  <input
                    value={cliente.telefono}
                    inputMode="tel"
                    placeholder="10 dígitos"
                    onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })}
                  />
                </label>
              </div>

              <button className="boton boton-primario boton-ancho" onClick={cobrar}>
                Cobrar {dinero(total)}
              </button>
              <button className="boton boton-texto boton-ancho" onClick={() => setTicket([])}>
                Vaciar ticket
              </button>
            </>
          )}
        </aside>
      </div>

      <section className="bloque corte">
        <h2>Corte del día</h2>
        <div className="metricas">
          <div>
            <span>Ventas en tienda</span>
            <strong>{ventasHoy.length}</strong>
          </div>
          {corte.map((c) => (
            <div key={c.texto}>
              <span>{c.texto}</span>
              <strong>{dinero(c.total)}</strong>
            </div>
          ))}
        </div>
        <p className="nota">
          Total en tienda hoy: <strong>{dinero(ventasHoy.reduce((s, v) => s + v.total, 0))}</strong>
        </p>
      </section>

      {eligiendo && (
        <div className="modal" onClick={() => setEligiendo(null)}>
          <div className="modal-caja" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={eligiendo.producto.nombre}>
            <div className="elegir-cabeza">
              <span className="lp-arte">
                <Arte producto={eligiendo.producto} color={eligiendo.color} />
              </span>
              <div>
                <h2>{eligiendo.producto.nombre}</h2>
                <p className="suave">
                  {eligiendo.producto.stock - enTicket(eligiendo.producto.id)} {unidadTexto(eligiendo.producto)} disponibles
                </p>
              </div>
            </div>
            <h3 className="subtitulo">Color: {eligiendo.color}</h3>
            <div className="colores">
              {eligiendo.producto.colores.map((c) => (
                <button
                  key={c.nombre}
                  className={`color ${eligiendo.color === c.nombre ? 'activo' : ''}`}
                  onClick={() => setEligiendo({ ...eligiendo, color: c.nombre })}
                  aria-label={c.nombre}
                  title={c.nombre}
                >
                  <span style={{ background: c.hex }} />
                </button>
              ))}
            </div>
            <div className="fila-agregar">
              <Cantidad
                valor={eligiendo.cantidad}
                min={1}
                max={eligiendo.producto.stock - enTicket(eligiendo.producto.id)}
                onChange={(n) => setEligiendo({ ...eligiendo, cantidad: n })}
              />
              <button className="boton boton-primario boton-ancho" onClick={agregar}>
                Agregar al ticket
              </button>
            </div>
            <button className="boton boton-texto boton-ancho" onClick={() => setEligiendo(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
