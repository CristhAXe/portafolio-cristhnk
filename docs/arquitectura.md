# Arquitectura

Sitio estático multipágina, sin backend ni base de datos. Estilo de estudio inspirado en antfood.com: fondo negro, tipografía grotesca grande y animaciones hechas con CSS, SVG y JS mínimo.

## Páginas

- `index.html`: la home.
  - **Hero:** un `git log --graph` con mensajes personales que crece solo, y debajo una cinta con los roles buscados.
  - **«Mejoras que se notan»:** carrusel de 4 proyectos. Cada tarjeta lleva logo, color propio, cifra, diagrama SVG animado y barras de progreso dentro de la imagen.
  - **Recomendaciones:** una fila `.rec` por persona, con su texto completo de LinkedIn.
  - **Sobre mí:** foto fija, resumen en cifras y listas de Capacidades, Trabajo, Educación y Cursos.
  - **Blog:** tarjetas arrastrables.
  - **Stack:** un carrusel de logos con lo central, «Ver todo el stack» desplegable por categorías y una línea de habilidades.
- `proyectos.html` y `blog.html`: índices en cuadrícula con filtros por `data-tags`.
- `proyecto-<slug>.html`: portada con la misma imagen animada del carrusel, ficha lateral fija y el detalle completo, con «Mi mayor aporte», cifras, problema y resultado, «Lo que hice» y el flujo interactivo.
- `nota-<slug>.html` y `post-<slug>.html`: artículo completo en una columna de lectura, con índice, código, comparador Antes/Después, flujos y notas de trade-off.
- `404.html`: se sirve en cualquier ruta, así que sus enlaces internos son absolutos (`/index.html`).

## Estilos

- `src/styles.css` define la paleta (`--bg`, `--fg`, `--muted`, `--line`, `--charcoal`, `--glass`, `--accent`) y la escala tipográfica (`--fs-xs` … `--fs-xl`).
- Cada proyecto o artículo fija `--tint` con el color de su logo. De ahí salen el fondo de su tarjeta y `--hue`, que colorea sus diagramas.
- Los diagramas animados del carrusel son SVG en línea. Cada pieza declara su animación con variables CSS: `--a` (nombre), `--d` (retraso), `--t` (duración), `--e` (curva) y `--n` (repeticiones). Solo se animan dentro del `.slide.is-active`.
- Los componentes interactivos de los artículos y proyectos (comparador y flujo por pasos) funcionan solo con CSS, con radios + `:has`.

## Idioma

Cada texto existe en `es` y `en` dentro de elementos con `lang`. El atributo `lang` de `<html>` decide qué versión se ve (`html[lang='en'] body [lang='es'] { display: none }`). Un script en línea lo fija antes de pintar y `src/main.js` lo guarda en `localStorage` (`portfolio-language`).

## JS (`src/main.js`)

Bloques independientes. Cada uno comprueba que su elemento exista, porque el mismo archivo sirve a todas las páginas:
- idioma;
- menú móvil;
- historial de commits del hero;
- carrusel de proyectos, que avanza con `animationend` de la barra activa y se pausa fuera de pantalla;
- carrusel del stack;
- arrastre de tarjetas;
- filtros;
- copiar correo;
- aparición al hacer scroll.

`src/city.js` (ciudad de Contacto) y `src/foot.js` (marcador del pie) son módulos aparte que se descargan al acercarse a su sección. El marcador dibuja el texto en un canvas oculto y lo pasa a una rejilla de puntos; columnas y filas se definen en el CSS (`--cols`, `--rows`), que también reserva el alto.

## Movimiento

Todo respeta `prefers-reduced-motion`. En ese caso, los diagramas muestran su estado final, el carrusel no avanza solo y el carrusel del stack queda quieto.

## Build

Vite procesa cada HTML listado en `pages` (`vite.config.js`), resuelve `/src/...` y copia `public/` (og-image) a `dist/`.

## Deploy

Push a `main` → Cloudflare Workers, conectado al repo con `portafolio-cristh` como carpeta raíz, ejecuta `npx wrangler deploy`. Lee `wrangler.jsonc`: construye con `npm run build` y publica `dist/`, con `404.html` como página de error.

La dirección antigua de GitHub Pages solo redirige: `redirect.yml` genera, a partir de `.github/redirect.html`, una página mínima por cada HTML del sitio que lleva a la misma en Cloudflare.
