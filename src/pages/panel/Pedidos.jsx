import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Estado } from '../../components/comunes.jsx'
import { useDatos, getPedidos } from '../../lib/store.js'
import { dinero, hace, ENTREGAS } from '../../lib/reglas.js'

const VISTAS = {
  pendientes: {
    texto: 'Por atender',
    estados: ['pendiente_pago', 'pago_en_revision', 'por_pagar_en_tienda', 'en_preparacion', 'listo_recoger']
  },
  revision: { texto: 'Pagos por revisar', estados: ['pago_en_revision'] },
  preparar: { texto: 'Por preparar', estados: ['en_preparacion', 'por_pagar_en_tienda'] },
  enviados: { texto: 'Enviados', estados: ['enviado'] },
  tienda: { texto: 'Ventas en tienda', estados: null, canal: 'tienda' },
  cerrados: { texto: 'Cerrados', estados: ['entregado', 'cancelado'] },
  todos: { texto: 'Todos', estados: null }
}

const enVista = (vista, pedido) =>
  (!VISTAS[vista].estados || VISTAS[vista].estados.includes(pedido.estado)) &&
  (!VISTAS[vista].canal || pedido.canal === VISTAS[vista].canal)

export default function PanelPedidos() {
  const pedidos = useDatos(getPedidos)
  const [vista, setVista] = useState('pendientes')
  const [busqueda, setBusqueda] = useState('')

  const visibles = pedidos.filter(
    (p) =>
      enVista(vista, p) &&
      `${p.id} ${p.cliente.nombre} ${p.cliente.negocio}`.toLowerCase().includes(busqueda.trim().toLowerCase())
  )
  const hoy = new Date().toDateString()
  const deHoy = pedidos.filter((p) => new Date(p.creado).toDateString() === hoy && p.estado !== 'cancelado')
  const porRevisar = pedidos.filter((p) => p.estado === 'pago_en_revision').length
  const suma = (lista) => lista.reduce((s, p) => s + p.total, 0)
  const enLineaHoy = deHoy.filter((p) => p.canal !== 'tienda')
  const tiendaHoy = deHoy.filter((p) => p.canal === 'tienda')

  return (
    <>
      <div className="metricas panel-metricas">
        <div>
          <span>Vendido hoy</span>
          <strong>{dinero(suma(deHoy))}</strong>
        </div>
        <div>
          <span>En línea ({enLineaHoy.length})</span>
          <strong>{dinero(suma(enLineaHoy))}</strong>
        </div>
        <div>
          <span>En tienda ({tiendaHoy.length})</span>
          <strong>{dinero(suma(tiendaHoy))}</strong>
        </div>
        <div className={porRevisar ? 'llamativa' : ''}>
          <span>Pagos por revisar</span>
          <strong>{porRevisar}</strong>
        </div>
      </div>

      <input
        className="buscar"
        type="search"
        placeholder="Buscar por folio o cliente…"
        aria-label="Buscar por folio o cliente"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <div className="chips">
        {Object.entries(VISTAS).map(([clave, v]) => (
          <button key={clave} className={`chip ${vista === clave ? 'activo' : ''}`} onClick={() => setVista(clave)}>
            {v.texto} <small>{pedidos.filter((p) => enVista(clave, p)).length}</small>
          </button>
        ))}
      </div>

      <ul className="lista-pedidos">
        {visibles.map((p) => (
          <li key={p.id}>
            <Link to={`/panel/pedido/${p.id}`} className={`fila-pedido ${p.visto ? '' : 'nuevo'}`}>
              <div>
                <strong>
                  {p.id} {!p.visto && <span className="punto-nuevo">Nuevo</span>}
                  {p.canal === 'tienda' && <span className="etiqueta-canal">En tienda</span>}
                </strong>
                <span>
                  {p.cliente.nombre}
                  {p.cliente.negocio && ` · ${p.cliente.negocio}`}
                </span>
                <span className="suave">
                  {hace(p.creado)} · {ENTREGAS[p.entrega.tipo]}
                </span>
              </div>
              <div className="fila-derecha">
                <strong>{dinero(p.total)}</strong>
                <Estado estado={p.estado} />
              </div>
            </Link>
          </li>
        ))}
        {!visibles.length && <p className="vacio">No hay pedidos en esta vista.</p>}
      </ul>
    </>
  )
}
