// Ilustración de cada bolsa mientras no haya foto real. Si el producto tiene `foto`, se usa la foto.

// Aclara (+) u oscurece (-) un color hex.
function tono(hex, cantidad) {
  const n = parseInt(hex.slice(1), 16)
  return (
    '#' +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map((c) => Math.round(Math.min(255, Math.max(0, cantidad < 0 ? c * (1 + cantidad) : c + (255 - c) * cantidad))))
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
  )
}

const DORADO = '#c9a24f'

const FORMAS = {
  tote: (c, o) => (
    <>
      <path d="M66 84 Q66 36 100 36 Q134 36 134 84" fill="none" stroke={o} strokeWidth="7" strokeLinecap="round" />
      <path d="M78 84 Q78 48 100 48 Q122 48 122 84" fill="none" stroke={o} strokeWidth="5" strokeLinecap="round" opacity=".7" />
      <path d="M44 82 H156 L166 168 Q167 176 159 176 H41 Q33 176 34 168 Z" fill={c} />
      <path d="M44 82 H156 L158 98 H42 Z" fill={o} opacity=".35" />
      <path d="M50 165 H150" stroke={o} strokeWidth="1.5" strokeDasharray="4 4" opacity=".6" />
      <rect x="92" y="94" width="16" height="10" rx="2" fill={DORADO} />
    </>
  ),
  bandolera: (c, o) => (
    <>
      <path d="M58 104 Q100 -6 142 104" fill="none" stroke={o} strokeWidth="4" />
      <rect x="52" y="96" width="96" height="70" rx="14" fill={c} />
      <path d="M52 110 Q52 96 66 96 H134 Q148 96 148 110 V128 Q100 146 52 128 Z" fill={o} opacity=".55" />
      <circle cx="100" cy="136" r="6" fill={DORADO} />
      <circle cx="58" cy="102" r="3" fill={DORADO} />
      <circle cx="142" cy="102" r="3" fill={DORADO} />
    </>
  ),
  mochila: (c, o) => (
    <>
      <path d="M86 62 Q100 38 114 62" fill="none" stroke={o} strokeWidth="6" strokeLinecap="round" />
      <rect x="54" y="58" width="92" height="120" rx="24" fill={c} />
      <path d="M54 86 Q54 58 82 58 H118 Q146 58 146 86 V112 Q100 128 54 112 Z" fill={o} opacity=".5" />
      <rect x="94" y="110" width="12" height="16" rx="3" fill={DORADO} />
      <rect x="70" y="138" width="60" height="28" rx="8" fill={o} opacity=".3" />
    </>
  ),
  satchel: (c, o) => (
    <>
      <path d="M74 98 Q74 60 100 60 Q126 60 126 98" fill="none" stroke={o} strokeWidth="8" strokeLinecap="round" />
      <path d="M44 96 H156 L163 168 Q164 176 156 176 H44 Q36 176 37 168 Z" fill={c} />
      <path d="M44 96 H156 L158 122 Q100 134 42 122 Z" fill={o} opacity=".45" />
      <rect x="90" y="118" width="20" height="14" rx="3" fill={DORADO} />
      <path d="M40 160 H160" stroke={o} strokeWidth="1.5" strokeDasharray="4 4" opacity=".5" />
    </>
  ),
  bucket: (c, o) => (
    <>
      <path d="M62 84 Q100 6 138 84" fill="none" stroke={o} strokeWidth="5" />
      <path d="M58 82 H142 L152 162 Q100 188 48 162 Z" fill={c} />
      <ellipse cx="100" cy="84" rx="42" ry="8" fill={o} opacity=".6" />
      <path d="M62 92 Q100 104 138 92" fill="none" stroke={DORADO} strokeWidth="2.5" />
      <circle cx="100" cy="102" r="4" fill={DORADO} />
    </>
  ),
  shopper: (c, o) => (
    <>
      <path d="M62 80 Q62 26 100 26 Q138 26 138 80" fill="none" stroke={o} strokeWidth="6" strokeLinecap="round" />
      <path d="M34 78 H166 L156 176 H44 Z" fill={c} />
      {[96, 114, 132, 150, 168].map((y) => (
        <path key={y} d={`M${36 + (y - 78) * 0.02} ${y} H${164 - (y - 78) * 0.02}`} stroke={o} strokeWidth="1.5" opacity=".35" />
      ))}
      {[60, 80, 100, 120, 140].map((x) => (
        <path key={x} d={`M${x} 80 L${x + (x - 100) * -0.08} 174`} stroke={o} strokeWidth="1.2" opacity=".25" />
      ))}
    </>
  ),
  clutch: (c) => (
    <>
      <path d="M48 104 Q100 30 152 104" fill="none" stroke={DORADO} strokeWidth="2.5" strokeDasharray="3 3" />
      <rect x="38" y="100" width="124" height="60" rx="10" fill={c} />
      <path d="M38 108 Q38 100 48 100 H152 Q162 100 162 108 L100 138 Z" fill={tono(c, 0.18)} />
      <circle cx="100" cy="134" r="5" fill={DORADO} />
    </>
  ),
  rinonera: (c, o) => (
    <>
      <path d="M20 112 H180" stroke={o} strokeWidth="9" strokeLinecap="round" />
      <path d="M44 100 Q44 84 64 84 H136 Q156 84 156 100 V128 Q156 148 132 150 H68 Q44 148 44 128 Z" fill={c} />
      <path d="M58 104 Q100 96 142 104" fill="none" stroke={o} strokeWidth="2" />
      <path d="M62 128 Q100 120 138 128" fill="none" stroke={o} strokeWidth="2" />
      <rect x="138" y="100" width="5" height="10" rx="1" fill={DORADO} />
      <rect x="134" y="124" width="5" height="10" rx="1" fill={DORADO} />
    </>
  ),
  cartera: (c, o) => (
    <>
      <rect x="34" y="82" width="132" height="74" rx="9" fill={c} />
      <path d="M34 92 Q34 82 44 82 H156 Q166 82 166 92 V116 H34 Z" fill={o} opacity=".45" />
      <rect x="146" y="108" width="14" height="16" rx="3" fill={DORADO} />
      <path d="M44 146 H124" stroke={o} strokeWidth="1.5" strokeDasharray="4 4" opacity=".5" />
    </>
  ),
  monedero: (c, o) => (
    <>
      <circle cx="146" cy="88" r="10" fill="none" stroke={DORADO} strokeWidth="3" />
      <path d="M140 96 L132 106" stroke={DORADO} strokeWidth="3" />
      <path d="M54 110 Q54 98 66 98 H134 Q146 98 146 110 V150 Q146 162 134 162 H66 Q54 162 54 150 Z" fill={c} />
      <path d="M58 112 H142" stroke={o} strokeWidth="2.5" strokeDasharray="2 2" />
      <rect x="128" y="106" width="6" height="12" rx="1" fill={DORADO} />
    </>
  )
}

export const ESTILOS_ARTE = Object.keys(FORMAS)

export default function Arte({ producto, color, className = '' }) {
  const hex = (producto.colores.find((c) => c.nombre === color) || producto.colores[0])?.hex || '#999999'
  if (producto.foto) {
    return <img className={`arte ${className}`} src={producto.foto} alt={producto.nombre} loading="lazy" />
  }
  const forma = FORMAS[producto.arte] || FORMAS.tote
  return (
    <svg className={`arte ${className}`} viewBox="0 0 200 200" role="img" aria-label={`${producto.nombre}, ilustración`}>
      <rect width="200" height="200" fill={tono(hex, 0.86)} />
      <ellipse cx="100" cy="182" rx="66" ry="7" fill={tono(hex, -0.5)} opacity=".12" />
      {forma(hex, tono(hex, -0.35))}
    </svg>
  )
}
