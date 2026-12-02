import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/hoover-tooltip/',
  plugins: [react()],
})