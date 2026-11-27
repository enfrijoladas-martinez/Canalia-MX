import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import marca from './src/config/marca.json'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: `${marca.nombre} · Mayoreo`,
        short_name: marca.nombre,
        description: marca.descripcion,
        start_url: '/',
        display: 'standalone',
        background_color: marca.colores.fondo,
        theme_color: marca.colores.primario,
        lang: 'es-MX',
        scope: '/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [{ name: 'Panel de la tienda', url: '/panel' }]
      },
      workbox: {
        navigateFallback: '/index.html'
      }
    })
  ]
})
