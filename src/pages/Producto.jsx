import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Arte from '../components/Arte.jsx'
import Icono from '../components/Icono.jsx'
import { Cantidad } from '../components/comunes.jsx'
import { useDatos, getProducto, getCarrito, agregarAlCarrito } from '../lib/store.js'
import { dinero, escalaPara, unidadTexto } from '../lib/reglas.js'
import { avisar } from '../lib/avisos.js'

export default function Producto() {
  const { id } = useParams()
  const navegar = useNavigate()
  const producto = useDatos(() => getProducto(id))
  const enCarrito = useDatos(() =>
    getCarrito()
      .filter((l) => l.productoId === id)
      .reduce((s, l) => s + l.cantidad, 0)
  )
  const [color, setColor] = useState(() => producto?.colores[0]?.nombre)
  const [cantidad, setCantidad] = useState(() => Math.max(1, (producto?.minimo || 1) - enCarrito))

  if (!producto || !producto.activo) {
    return (
      <p className="vacio">
        Este producto no está disponible. <Link to="/">Volver al catálogo</Link>
      </p>
    )
  }

  const total = enCarrito + cantidad
  const { actual, siguiente } = escalaPara(producto, total)
  const disponibles = Math.max(0, producto.stock - enCarrito)
  const esPaquete = producto.unidad === 'paquete'

  function agregar() {
    agregarAlCarrito(producto.id, color, cantidad)
    avisar(`${cantidad} ${unidadTexto(producto, cantidad)} de ${producto.nombre} (${color}) al carrito`)
    setCantidad(1)
  }

  return (
    <article className="producto">
      <button className="volver" onClick={() => navegar(-1)}>
        <Icono nombre="atras" tam={18} /> Volver
      </button>
      <div className="producto-arte">
        <Arte producto={producto} color={color} />
      </div>

      <div className="producto-info">
        <p className="categoria">{producto.categoria}</p>
        <h1>{producto.nombre}</h1>
        <p className="producto-precio">
          <strong>{dinero(actual.precio)}</strong> por pieza
          {esPaquete && (
            <span>
              {' '}· {dinero(actual.precio * producto.piezasPorUnidad)} el paquete de {producto.piezasPorUnidad}
            </span>
          )}
        </p>
        {producto.precioPublicoSugerido > 0 && (
          <p className="sugerido">
            Precio al público sugerido {dinero(producto.precioPublicoSugerido)}: ganas{' '}
            {dinero(producto.precioPublicoSugerido - actual.precio)} por pieza
          </p>
        )}

        <h2 className="subtitulo">Precio por volumen</h2>
        <table className="escalas">
          <tbody>
            {producto.escalas.map((e, i) => {
              const hasta = producto.escalas[i + 1] ? producto.escalas[i + 1].desde - 1 : null
              return (
                <tr key={e.desde} className={e === actual ? 'activa' : ''}>
                  <td>
                    {hasta ? `${e.desde} a ${hasta}` : `${e.desde} o más`} {unidadTexto(producto)}
                  </td>
                  <td>{dinero(e.precio)} c/pieza</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="nota">
          Mínimo {producto.minimo} {unidadTexto(producto, producto.minimo)} por modelo. Puedes combinar colores y el
          precio se calcula con el total del modelo.
        </p>

        <h2 className="subtitulo">Color: {color}</h2>
        <div className="colores">
          {producto.colores.map((c) => (
            <button
              key={c.nombre}
              className={`color ${color === c.nombre ? 'activo' : ''}`}
              onClick={() => setColor(c.nombre)}
              aria-label={c.nombre}
              title={c.nombre}
            >
              <span style={{ background: c.hex }} />
            </button>
          ))}
        </div>

        {disponibles === 0 ? (
          <p className="agotado">
            {producto.stock === 0
              ? 'Agotado por ahora. Pregúntanos por WhatsApp cuándo vuelve a llegar.'
              : 'Ya tienes en el carrito todo el stock disponible.'}
          </p>
        ) : (
          <>
            <div className="fila-agregar">
              <Cantidad valor={cantidad} min={1} max={disponibles} onChange={setCantidad} />
              <button className="boton boton-primario boton-ancho" onClick={agregar}>
                Agregar · {dinero(cantidad * producto.piezasPorUnidad * actual.precio)}
              </button>
            </div>
            <p className="nota">
              {enCarrito > 0 && <>Ya llevas {enCarrito} en el carrito. </>}
              {total < producto.minimo
                ? `Te faltan ${producto.minimo - total} para el mínimo.`
                : siguiente
                  ? `Con ${siguiente.desde - total} más bajas a ${dinero(siguiente.precio)} por pieza.`
                  : 'Ya tienes el mejor precio.'}{' '}
              Disponibles: {disponibles}.
            </p>
          </>
        )}

        <dl className="ficha">
          <dt>Descripción</dt>
          <dd>{producto.descripcion}</dd>
          <dt>Medidas</dt>
          <dd>{producto.medidas}</dd>
          <dt>Material</dt>
          <dd>{producto.material}</dd>
          {esPaquete && (
            <>
              <dt>Presentación</dt>
              <dd>Paquete de {producto.piezasPorUnidad} piezas</dd>
            </>
          )}
        </dl>

        {enCarrito > 0 && (
          <Link to="/carrito" className="boton boton-secundario boton-ancho">
            Ver carrito
          </Link>
        )}
      </div>
    </article>
  )
}
