import { useEffect } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Icono from './components/Icono.jsx'
import { Avisos, SubirAlCambiar } from './components/comunes.jsx'
import { useDatos, getCarrito, getConfig, getPedidos, panelRol, salirPanel, escucharEventos } from './lib/store.js'
import { dinero } from './lib/reglas.js'
import { avisar, sonarCampana } from './lib/avisos.js'

import Catalogo from './pages/Catalogo.jsx'
import Producto from './pages/Producto.jsx'
import Carrito from './pages/Carrito.jsx'
import Checkout from './pages/Checkout.jsx'
import Pago from './pages/Pago.jsx'
import Pedido from './pages/Pedido.jsx'
import MisPedidos from './pages/MisPedidos.jsx'
import Entrar from './pages/panel/Entrar.jsx'
import PanelPedidos from './pages/panel/Pedidos.jsx'
import PedidoPanel from './pages/panel/PedidoPanel.jsx'
import PanelProductos from './pages/panel/Productos.jsx'
import Ajustes from './pages/panel/Ajustes.jsx'
import Vender from './pages/panel/Vender.jsx'

function Tienda() {
  const lineas = useDatos(() => getCarrito().length)
  const config = useDatos(getConfig)

  return (
    <div className="app">
      <header className="encabezado">
        <Link to="/" className="logo">
          <span className="logo-nombre">{config.nombre}</span>
          <span className="logo-eslogan">{config.eslogan}</span>
        </Link>
        <Link to="/carrito" className="boton-icono" aria-label="Carrito">
          <Icono nombre="carrito" />
          {lineas > 0 && <span className="globo">{lineas}</span>}
        </Link>
      </header>

      <main className="contenido">
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/producto/:id" element={<Producto />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pago/:id" element={<Pago />} />
          <Route path="/pedido/:id" element={<Pedido />} />
          <Route path="/pedidos" element={<MisPedidos />} />
          <Route
            path="*"
            element={
              <p className="vacio">
                Página no encontrada. <Link to="/">Ir al catálogo</Link>
              </p>
            }
          />
        </Routes>
      </main>

      <footer className="pie">
        <p>{config.contacto.direccion}</p>
        <p>
          {config.contacto.horario} · Tel. {config.contacto.telefono}
        </p>
        <p className="pie-demo">
          Demo de pedidos por mayoreo. {config.avisoImagenes} <Link to="/panel">Panel de la tienda</Link>
        </p>
      </footer>

      <nav className="nav-inferior">
        <NavLink to="/" end>
          <Icono nombre="catalogo" />
          Catálogo
        </NavLink>
        <NavLink to="/carrito">
          <Icono nombre="carrito" />
          Carrito
          {lineas > 0 && <span className="globo">{lineas}</span>}
        </NavLink>
        <NavLink to="/pedidos">
          <Icono nombre="pedidos" />
          Mis pedidos
        </NavLink>
      </nav>
    </div>
  )
}

function Panel() {
  const rol = useDatos(panelRol)
  const abierto = !!rol
  const esDuena = rol === 'duena'
  const sinVer = useDatos(() => getPedidos().filter((p) => !p.visto).length)
  const config = useDatos(getConfig)

  // Avisos en vivo cuando llega un pedido, un comprobante o una venta en tienda (desde otra pestaña del mismo navegador).
  useEffect(() => {
    if (!abierto) return
    return escucharEventos((e) => {
      if (e.tipo === 'venta_tienda') {
        avisar(`Venta en tienda ${e.id} · ${dinero(e.total)}`, 'nuevo', 5000)
      }
      if (e.tipo === 'pedido_nuevo') {
        avisar(`Pedido nuevo ${e.id} · ${e.nombre} · ${dinero(e.total)}`, 'nuevo', 6000)
        sonarCampana()
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(`Pedido nuevo ${e.id}`, { body: `${e.nombre} · ${dinero(e.total)}` })
        }
      }
      if (e.tipo === 'pedido_actualizado' && e.estado === 'pago_en_revision') {
        avisar(`Comprobante recibido en ${e.id}`, 'nuevo', 6000)
        sonarCampana()
      }
    })
  }, [abierto])

  useEffect(() => {
    document.title = sinVer ? `(${sinVer}) Panel · ${config.nombre}` : `Panel · ${config.nombre}`
    return () => {
      document.title = `${config.nombre} · ${config.eslogan}`
    }
  }, [sinVer, config.nombre, config.eslogan])

  if (!abierto) return <Entrar />

  return (
    <div className="app panel">
      <header className="encabezado">
        <Link to="/panel" className="logo">
          <span className="logo-nombre">{config.nombre}</span>
          <span className="logo-eslogan">
            {esDuena
              ? `Panel de la tienda · ${config.pagos.modo === 'pasarela' ? 'versión con pasarela' : 'versión transferencia/efectivo'}`
              : 'Vendedor · venta en tienda'}
          </span>
        </Link>
        <button className="boton-icono" onClick={salirPanel} aria-label="Salir">
          <Icono nombre="salir" />
        </button>
      </header>

      <main className="contenido">
        {esDuena ? (
          <Routes>
            <Route path="/panel" element={<PanelPedidos />} />
            <Route path="/panel/vender" element={<Vender />} />
            <Route path="/panel/pedido/:id" element={<PedidoPanel />} />
            <Route path="/panel/productos" element={<PanelProductos />} />
            <Route path="/panel/ajustes" element={<Ajustes />} />
            <Route path="*" element={<Navigate to="/panel" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/panel/vender" element={<Vender />} />
            <Route path="*" element={<Navigate to="/panel/vender" replace />} />
          </Routes>
        )}
      </main>

      {esDuena && (
        <nav className="nav-inferior">
          <NavLink to="/panel" end>
            <Icono nombre="pedidos" />
            Pedidos
            {sinVer > 0 && <span className="globo">{sinVer}</span>}
          </NavLink>
          <NavLink to="/panel/vender">
            <Icono nombre="efectivo" />
            Vender
          </NavLink>
          <NavLink to="/panel/productos">
            <Icono nombre="catalogo" />
            Productos
          </NavLink>
          <NavLink to="/panel/ajustes">
            <Icono nombre="ajustes" />
            Ajustes
          </NavLink>
        </nav>
      )}
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  return (
    <>
      {pathname.startsWith('/panel') ? <Panel /> : <Tienda />}
      <Avisos />
      <SubirAlCambiar />
    </>
  )
}
