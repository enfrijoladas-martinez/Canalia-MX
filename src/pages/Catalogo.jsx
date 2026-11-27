import { useState } from 'react'
import { Link } from 'react-router-dom'
import Arte from '../components/Arte.jsx'
import { useDatos, getProductos, getCategorias, getConfig } from '../lib/store.js'
import { dinero, precioDesde, unidadTexto } from '../lib/reglas.js'

export default function Catalogo() {
  const productos = useDatos(() => getProductos().filter((p) => p.activo))
  const config = useDatos(getConfig)
  const [categoria, setCategoria] = useState('Todas')
  const [busqueda, setBusqueda] = useState('')

  const visibles = productos.filter(
    (p) =>
      (categoria === 'Todas' || p.categoria === categoria) &&
      p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
  )

  return (
    <>
      <section className="portada">
        <h1>Bolsas de moda a precio de mayoreo</h1>
        <p>{config.descripcion}</p>
        <ul className="ventajas">
          <li>Pedido mínimo {dinero(config.mayoreo.pedidoMinimo)}</li>
          <li>Mientras más compras, menos pagas por pieza</li>
          <li>Recoge en tienda, envío CDMX o a toda la República</li>
        </ul>
      </section>

      <div className="filtros">
        <input
          className="buscar"
          type="search"
          placeholder="Buscar modelo…"
          aria-label="Buscar modelo"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <div className="chips" role="tablist">
          {['Todas', ...getCategorias()].map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={categoria === c}
              className={`chip ${categoria === c ? 'activo' : ''}`}
              onClick={() => setCategoria(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="rejilla">
        {visibles.map((p) => (
          <Link key={p.id} to={`/producto/${p.id}`} className="tarjeta-producto">
            <div className="tarjeta-arte">
              <Arte producto={p} />
              {p.stock === 0 && <span className="etiqueta etiqueta-gris">Agotado</span>}
              {p.stock > 0 && p.stock <= 10 && <span className="etiqueta etiqueta-alerta">Últimas {p.stock}</span>}
              {p.destacado && p.stock > 10 && <span className="etiqueta">Más vendido</span>}
            </div>
            <div className="tarjeta-info">
              <h3>{p.nombre}</h3>
              <p className="precio">
                desde <strong>{dinero(precioDesde(p))}</strong> <small>c/pieza</small>
              </p>
              <p className="minimo">
                Mín. {p.minimo} {unidadTexto(p, p.minimo)}
              </p>
              <div className="puntos">
                {p.colores.map((c) => (
                  <span key={c.nombre} title={c.nombre} style={{ background: c.hex }} />
                ))}
              </div>
            </div>
          </Link>
        ))}
        {!visibles.length && <p className="vacio">No encontramos modelos con ese filtro.</p>}
      </div>
    </>
  )
}
