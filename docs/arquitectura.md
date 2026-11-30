# Arquitectura

Sitio estático multipágina, sin backend ni base de datos. Estilo blog antiguo / Wikipedia: una columna, serif, enlaces como prueba.

## Páginas

- `index.html`: foto redonda flotando a la derecha (el texto la rodea con `shape-outside: circle()` y sigue por debajo), bio en prosa y bloque de contacto (enlaces a la izquierda, formulario `mailto` a la derecha).
- `proyectos.html`: panel tipo mercado. Cinta de cifras clave, filtros (Todos · En producción · Hackathon) y una tarjeta-cotización por proyecto: cliente en grande, producto y estado, indicador principal con variación ▲▼, gráfico pequeño con datos reales, «Mi mayor aporte», cifras y stack con iconos. «Abrir caso» despliega pestañas Resumen (problema/resultado y captura), Arquitectura (flujo interactivo; en Michi Teach, cómo funciona y cómo está construido) y Detalle. Selector Panel | Lista: la Lista es un índice editorial (cliente, proyecto, capacidades) con vista previa que sigue al cursor. Cierra con Capacidades, Con quién y Cómo pienso (enlaces al blog). Filtros, vistas y pestañas son CSS puro (`:has`).
- `sobre-mi.html`: artículo estilo Wikipedia con infobox, índice y el diagrama de trayectoria (SVG que se dibuja al hacer scroll).
- `404.html`: la sirve GitHub Pages en cualquier ruta, así que sus enlaces internos son absolutos (`/portafolio-cristhnk/...`).
- `notas.html` y `nota-<slug>.html`: archivo de notas técnicas y cada nota, con la comparación antes/después hecha solo con CSS (radios + `:has`).

## Idioma

Cada texto existe en `es` y `en` dentro de elementos con `lang`. Dos radios (`#lang-es`, `#lang-en`) muestran uno u otro con `body:has(...)`. `src/lang.js` sincroniza el radio con `localStorage` (`portfolio-language`) para que el idioma se mantenga entre páginas.

## Build

Vite procesa cada HTML listado en `pages` (`vite.config.js`), resuelve `/src/...` con la `base` `/portafolio-cristhnk/` y copia `public/` (og-image) a `dist/`.

## Movimiento

Las animaciones (dibujo de la trayectoria, estrellas, punto de la petición) van dentro de `prefers-reduced-motion: no-preference`; las ligadas al scroll, además, dentro de `@supports (animation-timeline: view())`.

## Deploy

Push a `main` → GitHub Actions instala con `npm ci`, ejecuta `npm run build` y publica `portafolio-cristh/dist` en GitHub Pages.
