import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Send /api calls to the Express server while developing
  server: {
    host: true, // also reachable from your phone on the same Wi-Fi: http://<your PC's IPv4>:5173
    proxy: {
      '/api': 'http://localhost:3001',
      '/uploads': 'http://localhost:3001',
    },
  },
})
