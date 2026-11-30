import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Sitio estático multipágina: cada HTML de la raíz es una entrada.
const pages = ['index', 'proyectos', 'blog', '404', 'proyecto-incloudy', 'proyecto-michi-teach', 'proyecto-neuro-lab', 'proyecto-nexia', 'nota-carga-contable', 'nota-dashboards-5s', 'nota-portafolio-ligero', 'post-codigo-facil-entender-dificil', 'post-ia-velocidad-proposito']

export default defineConfig({
  base: '/portafolio-cristhnk/',
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((page) => [page, resolve(import.meta.dirname, `${page}.html`)])),
    },
  },
})
