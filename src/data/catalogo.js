// Catálogo inicial. En la demo, los cambios que haga la tienda desde el panel
// se guardan en el navegador y reemplazan esta lista.
export const categorias = [
  'Bolsas de mano',
  'Bandoleras',
  'Mochilas',
  'Totes y shoppers',
  'Fiesta',
  'Carteras y monederos'
]

export const productos = [
  {
    id: 'lucia',
    nombre: 'Tote Lucía',
    categoria: 'Totes y shoppers',
    descripcion: 'Tote amplia de piel sintética con cierre, bolsillo interior y asas reforzadas. La más vendida para tienda.',
    medidas: '38 × 30 × 13 cm',
    material: 'Piel sintética',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 3,
    escalas: [
      { desde: 3, precio: 420 },
      { desde: 12, precio: 380 },
      { desde: 30, precio: 345 }
    ],
    precioPublicoSugerido: 690,
    colores: [
      { nombre: 'Camel', hex: '#b77b45' },
      { nombre: 'Negro', hex: '#2a2523' },
      { nombre: 'Vino', hex: '#6e2433' },
      { nombre: 'Arena', hex: '#d8c3a5' }
    ],
    stock: 140,
    arte: 'tote',
    foto: '',
    destacado: true,
    activo: true
  },
  {
    id: 'mia',
    nombre: 'Bandolera Mía',
    categoria: 'Bandoleras',
    descripcion: 'Bandolera compacta con correa ajustable y desmontable. Herrajes dorados.',
    medidas: '24 × 16 × 7 cm',
    material: 'Piel sintética texturizada',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 3,
    escalas: [
      { desde: 3, precio: 320 },
      { desde: 12, precio: 290 },
      { desde: 30, precio: 260 }
    ],
    precioPublicoSugerido: 520,
    colores: [
      { nombre: 'Negro', hex: '#2a2523' },
      { nombre: 'Rosa palo', hex: '#d9a6a1' },
      { nombre: 'Verde olivo', hex: '#6b6b3a' }
    ],
    stock: 96,
    arte: 'bandolera',
    foto: '',
    destacado: true,
    activo: true
  },
  {
    id: 'alma',
    nombre: 'Mochila Alma',
    categoria: 'Mochilas',
    descripcion: 'Mochila urbana con solapa magnética, compartimento para tablet y bolsillo trasero antirrobo.',
    medidas: '30 × 28 × 12 cm',
    material: 'Piel sintética',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 3,
    escalas: [
      { desde: 3, precio: 390 },
      { desde: 12, precio: 355 },
      { desde: 30, precio: 320 }
    ],
    precioPublicoSugerido: 640,
    colores: [
      { nombre: 'Café', hex: '#6b4430' },
      { nombre: 'Negro', hex: '#2a2523' },
      { nombre: 'Gris', hex: '#8d8a86' }
    ],
    stock: 60,
    arte: 'mochila',
    foto: '',
    destacado: false,
    activo: true
  },
  {
    id: 'valentina',
    nombre: 'Bolsa Valentina',
    categoria: 'Bolsas de mano',
    descripcion: 'Bolsa de mano estructurada con asa superior y correa larga. Ideal para oficina.',
    medidas: '28 × 22 × 11 cm',
    material: 'Piel sintética saffiano',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 3,
    escalas: [
      { desde: 3, precio: 450 },
      { desde: 12, precio: 410 },
      { desde: 30, precio: 370 }
    ],
    precioPublicoSugerido: 750,
    colores: [
      { nombre: 'Vino', hex: '#6e2433' },
      { nombre: 'Negro', hex: '#2a2523' },
      { nombre: 'Hueso', hex: '#e9e0d2' }
    ],
    stock: 72,
    arte: 'satchel',
    foto: '',
    destacado: true,
    activo: true
  },
  {
    id: 'rocio',
    nombre: 'Bucket Rocío',
    categoria: 'Bolsas de mano',
    descripcion: 'Bolsa tipo cubeta con jareta, cartera interior desmontable y correa al hombro.',
    medidas: '25 × 27 × 16 cm',
    material: 'Gamuza sintética',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 3,
    escalas: [
      { desde: 3, precio: 360 },
      { desde: 12, precio: 325 },
      { desde: 30, precio: 295 }
    ],
    precioPublicoSugerido: 590,
    colores: [
      { nombre: 'Mostaza', hex: '#c8902f' },
      { nombre: 'Chocolate', hex: '#4e3326' },
      { nombre: 'Azul marino', hex: '#26324f' }
    ],
    stock: 45,
    arte: 'bucket',
    foto: '',
    destacado: false,
    activo: true
  },
  {
    id: 'playa',
    nombre: 'Shopper Playa',
    categoria: 'Totes y shoppers',
    descripcion: 'Shopper tejida de rafia, ligera y amplia. Temporada primavera-verano.',
    medidas: '45 × 32 × 15 cm',
    material: 'Rafia tejida',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 6,
    escalas: [
      { desde: 6, precio: 260 },
      { desde: 24, precio: 230 },
      { desde: 60, precio: 205 }
    ],
    precioPublicoSugerido: 450,
    colores: [
      { nombre: 'Natural', hex: '#d9c08c' },
      { nombre: 'Blanco', hex: '#efe9dd' },
      { nombre: 'Terracota', hex: '#b5573a' }
    ],
    stock: 120,
    arte: 'shopper',
    foto: '',
    destacado: false,
    activo: true
  },
  {
    id: 'noche',
    nombre: 'Clutch Noche',
    categoria: 'Fiesta',
    descripcion: 'Clutch de fiesta con brillo y cadena desmontable. Se vende mucho en temporada de graduaciones y bodas.',
    medidas: '22 × 12 × 5 cm',
    material: 'Textil satinado con brillo',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 6,
    escalas: [
      { desde: 6, precio: 210 },
      { desde: 24, precio: 185 },
      { desde: 60, precio: 165 }
    ],
    precioPublicoSugerido: 380,
    colores: [
      { nombre: 'Dorado', hex: '#c9a24f' },
      { nombre: 'Plata', hex: '#b9bcc0' },
      { nombre: 'Negro', hex: '#2a2523' }
    ],
    stock: 8,
    arte: 'clutch',
    foto: '',
    destacado: false,
    activo: true
  },
  {
    id: 'ruta',
    nombre: 'Riñonera Ruta',
    categoria: 'Bandoleras',
    descripcion: 'Riñonera / cangurera con dos cierres y correa ajustable. Se usa en la cintura o cruzada.',
    medidas: '26 × 13 × 6 cm',
    material: 'Nylon y piel sintética',
    unidad: 'pieza',
    piezasPorUnidad: 1,
    minimo: 6,
    escalas: [
      { desde: 6, precio: 190 },
      { desde: 24, precio: 170 },
      { desde: 60, precio: 150 }
    ],
    precioPublicoSugerido: 330,
    colores: [
      { nombre: 'Negro', hex: '#2a2523' },
      { nombre: 'Beige', hex: '#cdb79a' },
      { nombre: 'Lila', hex: '#a99ac4' }
    ],
    stock: 0,
    arte: 'rinonera',
    foto: '',
    destacado: false,
    activo: true
  },
  {
    id: 'bolsillo',
    nombre: 'Cartera Bolsillo',
    categoria: 'Carteras y monederos',
    descripcion: 'Cartera larga con broche, 8 ranuras para tarjetas y monedero con cierre. Se vende por paquete de 12 piezas surtidas.',
    medidas: '19 × 10 × 2.5 cm',
    material: 'Piel sintética',
    unidad: 'paquete',
    piezasPorUnidad: 12,
    minimo: 1,
    escalas: [
      { desde: 1, precio: 95 },
      { desde: 3, precio: 85 },
      { desde: 6, precio: 76 }
    ],
    precioPublicoSugerido: 180,
    colores: [
      { nombre: 'Surtido', hex: '#9b5a43' },
      { nombre: 'Negro', hex: '#2a2523' }
    ],
    stock: 30,
    arte: 'cartera',
    foto: '',
    destacado: false,
    activo: true
  },
  {
    id: 'moneda',
    nombre: 'Monedero Moneda',
    categoria: 'Carteras y monederos',
    descripcion: 'Monedero pequeño con cierre y llavero. Paquete de 24 piezas en colores surtidos; ideal para exhibir junto a la caja.',
    medidas: '12 × 9 × 2 cm',
    material: 'Piel sintética',
    unidad: 'paquete',
    piezasPorUnidad: 24,
    minimo: 1,
    escalas: [
      { desde: 1, precio: 45 },
      { desde: 3, precio: 40 },
      { desde: 6, precio: 36 }
    ],
    precioPublicoSugerido: 89,
    colores: [{ nombre: 'Surtido', hex: '#c56f62' }],
    stock: 25,
    arte: 'monedero',
    foto: '',
    destacado: false,
    activo: true
  }
]
