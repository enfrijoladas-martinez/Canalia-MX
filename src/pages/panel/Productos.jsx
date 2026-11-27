import { useState } from 'react'
import Arte, { ESTILOS_ARTE } from '../../components/Arte.jsx'
import Icono from '../../components/Icono.jsx'
import { useDatos, getProductos, getCategorias, guardarProducto } from '../../lib/store.js'
import { dinero, precioDesde, unidadTexto } from '../../lib/reglas.js'
import { avisar } from '../../lib/avisos.js'

const productoNuevo = () => ({
  id: 'p' + Date.now().toString(36),
  nombre: '',
  categoria: getCategorias()[0],
  descripcion: '',
  medidas: '',
  material: '',
  unidad: 'pieza',
  piezasPorUnidad: 1,
  minimo: 3,
  escalas: [
    { desde: 3, precio: 300 },
    { desde: 12, precio: 270 },
    { desde: 30, precio: 240 }
  ],
  precioPublicoSugerido: 0,
  colores: [{ nombre: 'Negro', hex: '#2a2523' }],
  stock: 0,
  arte: 'tote',
  foto: '',
  destacado: false,
  activo: true
})

function Editor({ inicial, alCerrar }) {
  const [p, setP] = useState(() => structuredClone(inicial))
  const campo = (clave, numero) => (e) => setP({ ...p, [clave]: numero ? Number(e.target.value) : e.target.value })
  const cambiarEscala = (i, clave) => (e) =>
    setP({ ...p, escalas: p.escalas.map((x, j) => (j === i ? { ...x, [clave]: Number(e.target.value) } : x)) })
  const cambiarColor = (i, clave) => (e) =>
    setP({ ...p, colores: p.colores.map((x, j) => (j === i ? { ...x, [clave]: e.target.value } : x)) })

  function guardar(e) {
    e.preventDefault()
    if (!p.nombre.trim()) return avisar('Ponle nombre al producto', 'error')
    const escalas = p.escalas.filter((x) => x.desde > 0 && x.precio > 0).sort((a, b) => a.desde - b.desde)
    if (!escalas.length) return avisar('Agrega al menos un precio', 'error')
    guardarProducto({
      ...p,
      escalas,
      minimo: Math.max(1, p.minimo),
      piezasPorUnidad: p.unidad === 'paquete' ? Math.max(2, p.piezasPorUnidad) : 1
    })
    avisar('Producto guardado')
    alCerrar()
  }

  return (
    <div className="modal" onClick={alCerrar}>
      <form className="modal-caja editor" onClick={(e) => e.stopPropagation()} onSubmit={guardar} role="dialog" aria-modal="true">
        <h2>{inicial.nombre ? `Editar ${inicial.nombre}` : 'Nuevo producto'}</h2>
        <div className="editor-arte">
          <Arte producto={p} />
        </div>
        <label className="campo">
          <span>Nombre</span>
          <input value={p.nombre} onChange={campo('nombre')} />
        </label>
        <div className="dos">
          <label className="campo">
            <span>Categoría</span>
            <select value={p.categoria} onChange={campo('categoria')}>
              {getCategorias().map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Stock ({p.unidad === 'paquete' ? 'paquetes' : 'piezas'})</span>
            <input type="number" min="0" value={p.stock} onChange={campo('stock', true)} />
          </label>
        </div>
        <label className="campo">
          <span>Descripción</span>
          <textarea rows="2" value={p.descripcion} onChange={campo('descripcion')} />
        </label>
        <div className="dos">
          <label className="campo">
            <span>Medidas</span>
            <input value={p.medidas} onChange={campo('medidas')} />
          </label>
          <label className="campo">
            <span>Material</span>
            <input value={p.material} onChange={campo('material')} />
          </label>
        </div>
        <div className="dos">
          <label className="campo">
            <span>Se vende por</span>
            <select
              value={p.unidad}
              onChange={(e) => setP({ ...p, unidad: e.target.value, piezasPorUnidad: e.target.value === 'paquete' ? 12 : 1 })}
            >
              <option value="pieza">Pieza</option>
              <option value="paquete">Paquete</option>
            </select>
          </label>
          {p.unidad === 'paquete' ? (
            <label className="campo">
              <span>Piezas por paquete</span>
              <input type="number" min="2" value={p.piezasPorUnidad} onChange={campo('piezasPorUnidad', true)} />
            </label>
          ) : (
            <label className="campo">
              <span>Precio público sugerido</span>
              <input type="number" min="0" value={p.precioPublicoSugerido} onChange={campo('precioPublicoSugerido', true)} />
            </label>
          )}
        </div>
        <label className="campo">
          <span>Mínimo de compra ({unidadTexto(p)})</span>
          <input type="number" min="1" value={p.minimo} onChange={campo('minimo', true)} />
        </label>

        <h3 className="subtitulo">Escalas de precio (por pieza)</h3>
        {p.escalas.map((x, i) => (
          <div key={i} className="fila-escala">
            <label>
              Desde <input type="number" min="1" value={x.desde} onChange={cambiarEscala(i, 'desde')} /> {unidadTexto(p)}
            </label>
            <label>
              $ <input type="number" min="1" value={x.precio} onChange={cambiarEscala(i, 'precio')} />
            </label>
            <button
              type="button"
              className="boton-icono"
              onClick={() => setP({ ...p, escalas: p.escalas.filter((_, j) => j !== i) })}
              aria-label="Quitar escala"
            >
              <Icono nombre="basura" tam={18} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="boton boton-texto"
          onClick={() =>
            setP({
              ...p,
              escalas: [...p.escalas, { desde: (p.escalas.at(-1)?.desde || 0) * 2 || 1, precio: p.escalas.at(-1)?.precio || 100 }]
            })
          }
        >
          <Icono nombre="mas" tam={16} /> Agregar escala
        </button>

        <h3 className="subtitulo">Colores</h3>
        {p.colores.map((c, i) => (
          <div key={i} className="fila-escala">
            <input type="color" value={c.hex} onChange={cambiarColor(i, 'hex')} aria-label="Color" />
            <input value={c.nombre} onChange={cambiarColor(i, 'nombre')} aria-label="Nombre del color" />
            <button
              type="button"
              className="boton-icono"
              disabled={p.colores.length === 1}
              onClick={() => setP({ ...p, colores: p.colores.filter((_, j) => j !== i) })}
              aria-label="Quitar color"
            >
              <Icono nombre="basura" tam={18} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="boton boton-texto"
          onClick={() => setP({ ...p, colores: [...p.colores, { nombre: 'Nuevo color', hex: '#8a3f2c' }] })}
        >
          <Icono nombre="mas" tam={16} /> Agregar color
        </button>

        <h3 className="subtitulo">Imagen</h3>
        <label className="campo">
          <span>
            URL de la foto <small>(si se deja vacío se usa la ilustración)</small>
          </span>
          <input value={p.foto} onChange={campo('foto')} placeholder="https://…" />
        </label>
        {!p.foto && (
          <label className="campo">
            <span>Ilustración</span>
            <select value={p.arte} onChange={campo('arte')}>
              {ESTILOS_ARTE.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
        )}
        <label className="check">
          <input type="checkbox" checked={p.destacado} onChange={(e) => setP({ ...p, destacado: e.target.checked })} /> Marcar
          como “más vendido”
        </label>
        <label className="check">
          <input type="checkbox" checked={p.activo} onChange={(e) => setP({ ...p, activo: e.target.checked })} /> Visible en
          el catálogo
        </label>
        <div className="acciones pegajosas">
          <button className="boton boton-primario">Guardar</button>
          <button type="button" className="boton boton-texto" onClick={alCerrar}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}

export default function PanelProductos() {
  const productos = useDatos(getProductos)
  const [editando, setEditando] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const visibles = productos.filter((p) => p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()))
  const agotadosVisibles = productos.filter((p) => p.activo && p.stock === 0).length

  return (
    <>
      <div className="fila-titulo">
        <h1 className="titulo">Productos</h1>
        <button className="boton boton-primario" onClick={() => setEditando(productoNuevo())}>
          <Icono nombre="mas" tam={18} /> Nuevo
        </button>
      </div>
      {agotadosVisibles > 0 && (
        <p className="alerta">{agotadosVisibles} producto(s) visibles sin stock: los clientes los ven como agotados.</p>
      )}
      <input
        className="buscar"
        type="search"
        placeholder="Buscar producto…"
        aria-label="Buscar producto"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <ul className="lista-productos">
        {visibles.map((p) => (
          <li key={p.id} className={p.activo ? '' : 'inactivo'}>
            <div className="lp-arte">
              <Arte producto={p} />
            </div>
            <div className="lp-info">
              <strong>{p.nombre}</strong>
              <span className="suave">
                desde {dinero(precioDesde(p))} · mín. {p.minimo} {unidadTexto(p, p.minimo)}
              </span>
              <div className="lp-stock">
                <span>Stock</span>
                <button
                  className="boton-icono"
                  onClick={() => guardarProducto({ ...p, stock: Math.max(0, p.stock - 1) })}
                  aria-label="Restar stock"
                >
                  <Icono nombre="menos" tam={16} />
                </button>
                <strong className={p.stock === 0 ? 'rojo' : p.stock <= 10 ? 'ambar' : ''}>{p.stock}</strong>
                <button className="boton-icono" onClick={() => guardarProducto({ ...p, stock: p.stock + 1 })} aria-label="Sumar stock">
                  <Icono nombre="mas" tam={16} />
                </button>
              </div>
            </div>
            <div className="lp-acciones">
              <label className="interruptor" title={p.activo ? 'Visible' : 'Oculto'}>
                <input
                  type="checkbox"
                  checked={p.activo}
                  onChange={() => guardarProducto({ ...p, activo: !p.activo })}
                  aria-label="Visible en catálogo"
                />
                <span />
              </label>
              <button className="boton-icono" onClick={() => setEditando(p)} aria-label={`Editar ${p.nombre}`}>
                <Icono nombre="editar" tam={20} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {editando && <Editor inicial={editando} alCerrar={() => setEditando(null)} />}
    </>
  )
}
