import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // Proxy API calls to the ASP.NET Core backend
      '/api': {
        target: process.env.SERVER_HTTPS || process.env.SERVER_HTTP || 'https://localhost:7562',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
