import { Link } from 'react-router-dom'
import Icono from '../components/Icono.jsx'
import { Estado } from '../components/comunes.jsx'
import { useDatos, getMisPedidos } from '../lib/store.js'
import { dinero, fechaCorta } from '../lib/reglas.js'

export default function MisPedidos() {
  const pedidos = useDatos(getMisPedidos)

  if (!pedidos.length) {
    return (
      <div className="vacio">
        <Icono nombre="pedidos" tam={40} />
        <p>Aún no tienes pedidos en este dispositivo.</p>
        <Link to="/" className="boton boton-primario">
          Ver catálogo
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="titulo">Mis pedidos</h1>
      <ul className="lista-pedidos">
        {pedidos.map((p) => (
          <li key={p.id}>
            <Link to={`/pedido/${p.id}`} className="fila-pedido">
              <div>
                <strong>{p.id}</strong>
                <span className="suave">
                  {fechaCorta(p.creado)} · {p.items.reduce((s, i) => s + i.piezas, 0)} piezas
                </span>
              </div>
              <div className="fila-derecha">
                <strong>{dinero(p.total)}</strong>
                <Estado estado={p.estado} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
