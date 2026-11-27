import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Icono from '../components/Icono.jsx'
import { useDatos, getCarrito, getProductos, getConfig, getPerfil, crearPedido } from '../lib/store.js'
import { dinero, lineasCarrito, resumenCarrito, costoEnvio, metodosDePago, METODOS } from '../lib/reglas.js'
import { avisar } from '../lib/avisos.js'

const ICONO_METODO = { tarjeta: 'tarjeta', transferencia: 'banco', efectivo: 'efectivo' }
const DIRECCION_VACIA = { calle: '', colonia: '', cp: '', ciudad: '', estado: '', referencias: '' }

export default function Checkout() {
  const navegar = useNavigate()
  const config = useDatos(getConfig)
  const lineas = useDatos(() => lineasCarrito(getCarrito(), getProductos()))
  const resumen = resumenCarrito(lineas, config)
  const perfil = getPerfil()

  const [cliente, setCliente] = useState({
    nombre: perfil?.nombre || '',
    negocio: perfil?.negocio || '',
    telefono: perfil?.telefono || '',
    email: perfil?.email || '',
    factura: false,
    rfc: ''
  })
  const [entrega, setEntrega] = useState('local')
  const [direccion, setDireccion] = useState(perfil?.direccion || DIRECCION_VACIA)
  const [metodoElegido, setMetodoElegido] = useState(null)
  const [errores, setErrores] = useState({})

  if (!lineas.length || !resumen.valido) return <Navigate to="/carrito" replace />

  const estado = entrega === 'local' ? 'Ciudad de México' : direccion.estado
  const envio = costoEnvio(config, entrega, estado, resumen.subtotal)
  const metodos = metodosDePago(config, entrega)
  const metodo = metodos.includes(metodoElegido) ? metodoElegido : metodos[0]
  const total = resumen.subtotal + (envio.costo || 0)

  const limpiarError = (campo) => errores[campo] && setErrores({ ...errores, [campo]: undefined })
  const cambiarCliente = (campo) => (e) => {
    limpiarError(campo)
    setCliente({ ...cliente, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  }
  const cambiarDireccion = (campo) => (e) => {
    limpiarError(campo)
    setDireccion({ ...direccion, [campo]: e.target.value })
  }

  function validar() {
    const e = {}
    if (cliente.nombre.trim().length < 3) e.nombre = 'Escribe tu nombre'
    if (cliente.telefono.replace(/\D/g, '').length !== 10) e.telefono = 'WhatsApp a 10 dígitos'
    if (cliente.email && !/^\S+@\S+\.\S+$/.test(cliente.email)) e.email = 'Correo no válido'
    if (cliente.factura && !/^[A-ZÑ&]{3,4}\d{6}[A-Z\d]{3}$/i.test(cliente.rfc.trim())) e.rfc = 'RFC no válido'
    if (entrega !== 'recoger') {
      if (!direccion.calle.trim()) e.calle = 'Calle y número'
      if (!direccion.colonia.trim()) e.colonia = 'Colonia'
      if (!/^\d{5}$/.test(direccion.cp)) e.cp = 'CP de 5 dígitos'
      if (entrega === 'nacional') {
        if (!direccion.ciudad.trim()) e.ciudad = 'Ciudad o municipio'
        if (!direccion.estado) e.estado = 'Elige el estado'
      }
    }
    setErrores(e)
    return !Object.keys(e).length
  }

  function enviar(ev) {
    ev.preventDefault()
    if (!validar()) {
      avisar('Revisa los datos marcados', 'error')
      setTimeout(() => document.querySelector('.campo-error input, .campo-error select')?.focus())
      return
    }
    const pedido = crearPedido({
      cliente: { ...cliente, telefono: cliente.telefono.replace(/\D/g, '') },
      entrega: {
        tipo: entrega,
        direccion:
          entrega === 'recoger'
            ? null
            : { ...direccion, ciudad: entrega === 'local' ? 'Ciudad de México' : direccion.ciudad, estado },
        estimado: envio.estimado
      },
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
      subtotal: resumen.subtotal,
      envio: envio.costo || 0,
      metodo
    })
    navegar(metodo === 'tarjeta' ? `/pago/${pedido.id}` : `/pedido/${pedido.id}`, { replace: true })
  }

  // Se llama como función (no como componente) para que los campos no pierdan el foco al escribir.
  const campo = ({ id, etiqueta, opcional, children }) => (
    <label className={`campo ${errores[id] ? 'campo-error' : ''}`}>
      <span>
        {etiqueta}
        {opcional && <small> (opcional)</small>}
      </span>
      {children}
      {errores[id] && <em>{errores[id]}</em>}
    </label>
  )

  const costoMinimoNacional = Math.min(...Object.values(config.envios.nacional.regiones).map((r) => r.costo))

  return (
    <form className="checkout" onSubmit={enviar} noValidate>
      <Link to="/carrito" className="volver">
        <Icono nombre="atras" tam={18} /> Carrito
      </Link>
      <h1 className="titulo">Finalizar pedido</h1>

      <section className="bloque">
        <h2>
          <span className="paso">1</span> Tus datos
        </h2>
        {campo({
          id: 'nombre',
          etiqueta: 'Nombre completo',
          children: <input value={cliente.nombre} onChange={cambiarCliente('nombre')} autoComplete="name" />
        })}
        {campo({
          id: 'negocio',
          etiqueta: 'Nombre de tu tienda o negocio',
          opcional: true,
          children: <input value={cliente.negocio} onChange={cambiarCliente('negocio')} autoComplete="organization" />
        })}
        {campo({
          id: 'telefono',
          etiqueta: 'WhatsApp',
          children: (
            <input
              value={cliente.telefono}
              onChange={cambiarCliente('telefono')}
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="10 dígitos"
            />
          )
        })}
        {campo({
          id: 'email',
          etiqueta: 'Correo',
          opcional: true,
          children: <input value={cliente.email} onChange={cambiarCliente('email')} type="email" autoComplete="email" />
        })}
        <label className="check">
          <input type="checkbox" checked={cliente.factura} onChange={cambiarCliente('factura')} /> Necesito factura
        </label>
        {cliente.factura &&
          campo({
            id: 'rfc',
            etiqueta: 'RFC',
            children: <input value={cliente.rfc} onChange={cambiarCliente('rfc')} autoCapitalize="characters" />
          })}
      </section>

      <section className="bloque">
        <h2>
          <span className="paso">2</span> Entrega
        </h2>
        <div className="opciones">
          {['recoger', 'local', 'nacional']
            .filter((t) => config.envios[t].activo)
            .map((t) => {
              const opcion = costoEnvio(config, t, t === 'local' ? 'Ciudad de México' : direccion.estado, resumen.subtotal)
              return (
                <label key={t} className={`opcion ${entrega === t ? 'activa' : ''}`}>
                  <input type="radio" name="entrega" checked={entrega === t} onChange={() => setEntrega(t)} />
                  <Icono nombre={t === 'recoger' ? 'tienda' : 'camion'} />
                  <span className="opcion-texto">
                    <strong>{config.envios[t].nombre}</strong>
                    <small>
                      {t === 'recoger' && config.contacto.direccion}
                      {t === 'local' && `${config.envios.local.cobertura} · ${config.envios.local.estimado}`}
                      {t === 'nacional' &&
                        `${config.envios.nacional.paqueterias} · ${opcion.costo === null ? 'según estado' : opcion.estimado}`}
                    </small>
                  </span>
                  <span className="opcion-precio">
                    {opcion.costo === null
                      ? 'desde ' + dinero(costoMinimoNacional)
                      : opcion.costo === 0
                        ? 'Gratis'
                        : dinero(opcion.costo)}
                  </span>
                </label>
              )
            })}
        </div>

        {entrega === 'local' && resumen.subtotal < config.envios.local.gratisDesde && (
          <p className="nota">Envío local gratis en pedidos desde {dinero(config.envios.local.gratisDesde)}.</p>
        )}
        {entrega === 'nacional' && resumen.subtotal < config.envios.nacional.gratisDesde && (
          <p className="nota">Envío nacional gratis en pedidos desde {dinero(config.envios.nacional.gratisDesde)}.</p>
        )}
        {entrega === 'recoger' && (
          <p className="nota">
            Horario: {config.contacto.horario}. {config.envios.recoger.estimado}.
          </p>
        )}

        {entrega !== 'recoger' && (
          <div className="direccion">
            {entrega === 'nacional' &&
              campo({
                id: 'estado',
                etiqueta: 'Estado',
                children: (
                  <select value={direccion.estado} onChange={cambiarDireccion('estado')}>
                    <option value="">Elige…</option>
                    {Object.keys(config.envios.nacional.estados).map((e) => (
                      <option key={e}>{e}</option>
                    ))}
                  </select>
                )
              })}
            {campo({
              id: 'calle',
              etiqueta: 'Calle y número',
              children: <input value={direccion.calle} onChange={cambiarDireccion('calle')} autoComplete="address-line1" />
            })}
            {campo({
              id: 'colonia',
              etiqueta: entrega === 'local' ? 'Colonia y alcaldía' : 'Colonia',
              children: <input value={direccion.colonia} onChange={cambiarDireccion('colonia')} />
            })}
            <div className="dos">
              {campo({
                id: 'cp',
                etiqueta: 'Código postal',
                children: (
                  <input
                    value={direccion.cp}
                    onChange={cambiarDireccion('cp')}
                    inputMode="numeric"
                    maxLength={5}
                    autoComplete="postal-code"
                  />
                )
              })}
              {entrega === 'nacional' &&
                campo({
                  id: 'ciudad',
                  etiqueta: 'Ciudad o municipio',
                  children: (
                    <input value={direccion.ciudad} onChange={cambiarDireccion('ciudad')} autoComplete="address-level2" />
                  )
                })}
            </div>
            {campo({
              id: 'referencias',
              etiqueta: 'Referencias',
              opcional: true,
              children: (
                <input
                  value={direccion.referencias}
                  onChange={cambiarDireccion('referencias')}
                  placeholder="Entre calles, color de fachada…"
                />
              )
            })}
          </div>
        )}
      </section>

      <section className="bloque">
        <h2>
          <span className="paso">3</span> Pago
        </h2>
        <div className="opciones">
          {metodos.map((m) => (
            <label key={m} className={`opcion ${metodo === m ? 'activa' : ''}`}>
              <input type="radio" name="metodo" checked={metodo === m} onChange={() => setMetodoElegido(m)} />
              <Icono nombre={ICONO_METODO[m]} />
              <span className="opcion-texto">
                <strong>{m === 'tarjeta' ? config.pagos.pasarela.nombre : METODOS[m]}</strong>
                <small>
                  {m === 'tarjeta' && 'Pago seguro en línea. Tu pedido se confirma al momento.'}
                  {m === 'transferencia' &&
                    'Te mostramos la CLABE y subes tu comprobante. Confirmamos y preparamos tu pedido.'}
                  {m === 'efectivo' && 'Apartamos tu pedido y pagas al recogerlo en tienda.'}
                </small>
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="resumen">
        <h2>Resumen</h2>
        {lineas.map((l) => (
          <div key={l.productoId + l.color} className="resumen-linea">
            <span>
              {l.cantidad} × {l.producto.nombre} <small>{l.color}</small>
            </span>
            <span>{dinero(l.subtotal)}</span>
          </div>
        ))}
        <div>
          <span>Subtotal ({resumen.piezas} piezas)</span>
          <span>{dinero(resumen.subtotal)}</span>
        </div>
        <div>
          <span>Envío</span>
          <span>{envio.costo === null ? 'Elige el estado' : envio.costo === 0 ? 'Gratis' : dinero(envio.costo)}</span>
        </div>
        <div className="resumen-total">
          <span>Total</span>
          <span>{dinero(total)}</span>
        </div>
        <button type="submit" className="boton boton-primario boton-ancho" disabled={envio.costo === null}>
          {metodo === 'tarjeta' ? `Ir a pagar ${dinero(total)}` : 'Confirmar pedido'}
        </button>
        <p className="nota">Al confirmar, apartamos las piezas de tu pedido.</p>
      </section>
    </form>
  )
}
