import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Docs (roadmap, guides, interview, component checklists), imported as text: import md from '@docs/components/button.md?raw'
      '@docs': fileURLToPath(new URL('./docs', import.meta.url)),
    },
  },
})
