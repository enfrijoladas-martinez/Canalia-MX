// Prepara el comprobante de pago: reduce las fotos para que no pesen y acepta PDF pequeños.
const LADO_MAXIMO = 1400
const PDF_MAXIMO = 1.5 * 1024 * 1024

const leerComoDataURL = (archivo) =>
  new Promise((resolver, rechazar) => {
    const lector = new FileReader()
    lector.onload = () => resolver(lector.result)
    lector.onerror = () => rechazar(new Error('No se pudo leer el archivo'))
    lector.readAsDataURL(archivo)
  })

export async function prepararComprobante(archivo) {
  if (archivo.type === 'application/pdf') {
    if (archivo.size > PDF_MAXIMO) throw new Error('El PDF pesa más de 1.5 MB. Mándalo como foto o captura de pantalla.')
    return { nombre: archivo.name, tipo: archivo.type, datos: await leerComoDataURL(archivo), subido: new Date().toISOString() }
  }
  if (!archivo.type.startsWith('image/')) throw new Error('Sube una foto, captura de pantalla o PDF.')

  const url = await leerComoDataURL(archivo)
  const img = await new Promise((resolver, rechazar) => {
    const i = new Image()
    i.onload = () => resolver(i)
    i.onerror = () => rechazar(new Error('No se pudo abrir la imagen'))
    i.src = url
  })
  const escala = Math.min(1, LADO_MAXIMO / Math.max(img.width, img.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(img.width * escala)
  lienzo.height = Math.round(img.height * escala)
  lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height)
  return { nombre: archivo.name, tipo: 'image/jpeg', datos: lienzo.toDataURL('image/jpeg', 0.75), subido: new Date().toISOString() }
}
