import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Toda petición que empiece con /apizent se reenvía al backend
      // El navegador solo ve localhost:5173 → sin CORS
      '/apizent': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        secure: false,
      },
      // Peticiones a /apipy se redirigen al servicio Python (Flask)
      '/apipy': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/apipy/, ''),
      },
    },
  },
})
