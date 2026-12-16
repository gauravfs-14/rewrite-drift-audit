import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/rewrite-drift-audit/',
  plugins: [react(), tailwindcss()],
  server: { fs: { allow: ['..'] } },
})
