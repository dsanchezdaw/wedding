import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // En desarrollo, la API (Cloudflare Functions + R2) se sirve con `npm run dev:api`
  server: { proxy: { '/api': 'http://127.0.0.1:8788' } },
})
