import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Sitio estático multipágina: cada HTML de la raíz es una entrada.
const pages = ['index', 'proyectos', 'sobre-mi', 'notas', 'nota-dashboards-5s', 'nota-carga-contable', 'nota-portafolio-ligero', 'post-ia-velocidad-proposito', 'post-codigo-facil-entender-dificil', '404']

export default defineConfig({
  base: '/portafolio-cristhnk/',
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((page) => [page, resolve(import.meta.dirname, `${page}.html`)])),
    },
  },
})
