import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import marca from './config/marca.json'
import './styles.css'

// Los colores de la marca se aplican como variables CSS.
for (const [nombre, valor] of Object.entries(marca.colores)) {
  document.documentElement.style.setProperty(`--${nombre}`, valor)
}
document.title = `${marca.nombre} · ${marca.eslogan}`

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
