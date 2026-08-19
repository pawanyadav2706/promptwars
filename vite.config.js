import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  server: {
    port: 5174,
    proxy: {
      '/api': 'http://localhost:4001',
    },
  },
})