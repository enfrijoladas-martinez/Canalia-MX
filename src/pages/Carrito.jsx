import { Link, useNavigate } from 'react-router-dom'
import Arte from '../components/Arte.jsx'
import Icono from '../components/Icono.jsx'
import { Cantidad } from '../components/comunes.jsx'
import { useDatos, getCarrito, getProductos, getConfig, cambiarCantidad } from '../lib/store.js'
import { dinero, lineasCarrito, resumenCarrito, unidadTexto } from '../lib/reglas.js'

export default function Carrito() {
  const navegar = useNavigate()
  const config = useDatos(getConfig)
  const lineas = useDatos(() => lineasCarrito(getCarrito(), getProductos()))
  const resumen = resumenCarrito(lineas, config)

  if (!lineas.length) {
    return (
      <div className="vacio">
        <Icono nombre="carrito" tam={40} />
        <p>Tu carrito está vacío.</p>
        <Link to="/" className="boton boton-primario">
          Ver catálogo
        </Link>
      </div>
    )
  }

  const porModelo = [...new Map(lineas.map((l) => [l.productoId, l])).values()]

  return (
    <>
      <h1 className="titulo">Carrito</h1>
      <ul className="lineas">
        {lineas.map((l) => (
          <li key={l.productoId + l.color} className="linea">
            <Link to={`/producto/${l.productoId}`} className="linea-arte">
              <Arte producto={l.producto} color={l.color} />
            </Link>
            <div className="linea-info">
              <strong>{l.producto.nombre}</strong>
              <span className="suave">
                {l.color} · {dinero(l.precioPieza)} c/pieza
                {l.producto.unidad === 'paquete' && ` · paquete de ${l.producto.piezasPorUnidad}`}
              </span>
              <div className="linea-acciones">
                <Cantidad
                  valor={l.cantidad}
                  min={0}
                  max={l.producto.stock - (l.totalProducto - l.cantidad)}
                  onChange={(n) => cambiarCantidad(l.productoId, l.color, n)}
                />
                <button className="boton-icono" onClick={() => cambiarCantidad(l.productoId, l.color, 0)} aria-label="Quitar">
                  <Icono nombre="basura" tam={20} />
                </button>
              </div>
            </div>
            <strong className="linea-total">{dinero(l.subtotal)}</strong>
          </li>
        ))}
      </ul>

      {porModelo.map((l) =>
        l.faltaMinimo ? (
          <p key={l.productoId} className="alerta">
            <strong>{l.producto.nombre}:</strong> agrega {l.faltaMinimo} {unidadTexto(l.producto, l.faltaMinimo)} más
            para llegar al mínimo de {l.producto.minimo}.
          </p>
        ) : l.siguiente ? (
          <p key={l.productoId} className="consejo">
            <strong>{l.producto.nombre}:</strong> con {l.siguiente.desde - l.totalProducto} más pagas{' '}
            {dinero(l.siguiente.precio)} por pieza.
          </p>
        ) : null
      )}

      <div className="resumen">
        <div>
          <span>Piezas</span>
          <span>{resumen.piezas}</span>
        </div>
        <div className="resumen-total">
          <span>Subtotal</span>
          <span>{dinero(resumen.subtotal)}</span>
        </div>
        <p className="nota">El costo de envío se calcula en el siguiente paso.</p>
        {resumen.faltaPedidoMinimo > 0 && (
          <p className="alerta">
            El pedido mínimo de mayoreo es {dinero(config.mayoreo.pedidoMinimo)}. Te faltan{' '}
            {dinero(resumen.faltaPedidoMinimo)}.
          </p>
        )}
        <button className="boton boton-primario boton-ancho" disabled={!resumen.valido} onClick={() => navegar('/checkout')}>
          Continuar con el pedido
        </button>
        <Link to="/" className="boton boton-texto boton-ancho">
          Seguir comprando
        </Link>
      </div>
    </>
  )
}
