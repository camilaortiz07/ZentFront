import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'

// Restaura el color de acento guardado antes de que React monte (evita parpadeo)
;(() => {
  const color = localStorage.getItem('zent_acento')
  if (color) {
    const r  = parseInt(color.slice(1, 3), 16)
    const g  = parseInt(color.slice(3, 5), 16)
    const b  = parseInt(color.slice(5, 7), 16)
    const nr = Math.round(r + (255 - r) * 0.25)
    const ng = Math.round(g + (255 - g) * 0.25)
    const nb = Math.round(b + (255 - b) * 0.25)
    const claro = `#${nr.toString(16).padStart(2,'0')}${ng.toString(16).padStart(2,'0')}${nb.toString(16).padStart(2,'0')}`
    document.documentElement.style.setProperty('--acento', color)
    document.documentElement.style.setProperty('--acento-claro', claro)
  }
})()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: 'rgba(15, 15, 30, 0.95)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          color: '#f1f5f9',
          backdropFilter: 'blur(20px)',
          borderRadius: '12px',
          fontSize: '14px',
          fontFamily: 'Inter, sans-serif',
        },
        success: {
          iconTheme: { primary: '#10b981', secondary: '#0d0d1a' },
        },
        error: {
          iconTheme: { primary: '#f43f5e', secondary: '#0d0d1a' },
        },
      }}
    />
  </StrictMode>,
)
