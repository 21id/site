import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, runnerImport, type Plugin } from 'vite'

const alias = { '@': fileURLToPath(new URL('./src', import.meta.url)) }

/** Puts the English page into index.html at build time. */
const prerender: Plugin = {
  name: 'prerender',
  apply: 'build',
  async transformIndexHtml(html) {
    const { module } = await runnerImport<{ render: () => string }>('/src/prerender.tsx', { configFile: false, root: fileURLToPath(new URL('.', import.meta.url)), resolve: { alias } })
    return html.replace('<div id="root"></div>', () => `<div id="root">${module.render()}</div>`)
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), prerender],
  resolve: { alias },
  test: { environment: 'jsdom' },
} as Parameters<typeof defineConfig>[0])
