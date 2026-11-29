# Arquitectura

Sitio estático de una página (SPA) sin backend ni base de datos.

## Componentes

- `App`: apila todas las secciones en una sola página y un footer; al cargar, hace scroll al ancla del hash. Persiste el idioma en `localStorage`.
- `Navbar`: anclas a las cuatro secciones, selector de idioma y enlace al CV en PDF. El enlace activo lo marca CSS (`view-timeline` + `timeline-scope`) según la sección que cruza el centro de la pantalla.
- `Hero`: portada de `#inicio` (titular, statement, botones y el tejón de tiza en móvil).
- `PageTemplate`: contenido de `#proyectos` (casos problema → qué hice → resultado, con diagrama; captura solo en proyectos públicos), `#sobre-mi` y `#contacto`.
- `Notes`: sección `#notas` con la lista y la vista de cada nota (`#notas/<slug>`). Los datos viven en `noteData.ts`; la comparación antes/después de la nota es solo CSS (radios + `:has`).
- Piezas de apoyo: `EditorialTitle`, `TextBlock`, `StackIcons`.

## Alternativa estática

`public/alternativas/sencillo/` es una versión del portafolio en HTML y CSS sin React (estilo blog antiguo): inicio, proyectos, sobre mí y notas. Vite la copia tal cual a `dist/`. El idioma usa la misma clave de `localStorage` que la app (`lang.js`) y el formulario de contacto abre un `mailto` (`contact.js`), porque Pages no tiene backend.

## Flujo

1. El navegador carga el bundle generado por Vite.
2. `App` renderiza todas las secciones y, al cargar, hace scroll al ancla del hash.
3. Las animaciones por scroll viven en `src/scroll-animations.css`, dentro de `@supports (animation-timeline: view())` y `prefers-reduced-motion: no-preference`. Los contenedores usan `overflow: clip` (no `hidden`) para no romper `view()`.

## Deploy

Push a `main` → GitHub Actions instala con `npm ci`, ejecuta `npm run build` y publica `portafolio-cristh/dist` en GitHub Pages.
