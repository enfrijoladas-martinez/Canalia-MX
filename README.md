# Canalia · Tienda de mayoreo

Tienda en línea para pedidos de bolsas por mayoreo, con panel para la tienda.

**Para el cliente:** catálogo con filtros, precios por volumen, carrito con mínimos de compra, checkout con envío (recoger, local CDMX o nacional), pago con tarjeta, transferencia con comprobante o efectivo al recoger, y seguimiento del pedido.

**Para la tienda (`/panel`):**

- PIN `1234` (dueña): pedidos con filtros, revisión de comprobantes, cambio de estado, avisos por WhatsApp, guía de envío, edición de productos e inventario, ajustes y venta en tienda.
- PIN `5678` (vendedor): solo **Vender en tienda**. Registra ventas del mostrador desde celular, tablet o laptop (precio al público o de mayoreo, efectivo con cambio, tarjeta con terminal o transferencia) y descuenta del mismo inventario que la tienda en línea. Incluye corte del día.

## Desarrollo

Necesitas Node.js 20 o más reciente.

```bash
npm install
npm run dev       # abre http://localhost:5173
npm run build     # genera la carpeta dist/
npm run preview   # sirve dist/ para probar la versión final
```

## Dónde se cambia cada cosa

| Qué | Archivo |
|---|---|
| Nombre, colores, contacto, WhatsApp, pedido mínimo, envíos, datos bancarios, PIN | `src/config/marca.json` |
| Productos y categorías iniciales | `src/data/catalogo.js` |
| Reglas de precios, envíos y estados de pedido | `src/lib/reglas.js` |
| Guardado de datos (hoy en el navegador) | `src/lib/store.js` |
| Pagos con tarjeta (simulado / Stripe) | `src/lib/pagos.js` |
| Estilos | `src/styles.css` |

## Estado actual: demo

Los datos (pedidos, carrito, cambios de productos) se guardan en el navegador de quien usa la app, así que el panel solo ve los pedidos hechos en ese mismo navegador. Para producción falta:

1. Una base de datos compartida (por ejemplo Supabase) en lugar de `localStorage`, en `src/lib/store.js`.
2. Inicio de sesión real para el panel en lugar del PIN.
3. Pasarela de pago real (Mercado Pago o Stripe) con un servidor o función que cree el cobro.
4. Fotos reales de los productos y datos reales de la tienda en `marca.json`.

## Publicación en Netlify

`netlify.toml` ya tiene la configuración: comando `npm run build` y carpeta `dist`. Al conectar el repositorio en Netlify, cada cambio en `main` se publica solo.
