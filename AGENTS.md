# Portafolio de Cristhian Nunoncca Kuriaki

Portafolio personal publicado en GitHub Pages, estilo blog: inicio (bio y contacto), proyectos, sobre mí, notas técnicas; en español e inglés.

## Stack

- HTML y CSS estáticos, multipágina, construidos con Vite 8 (en `portafolio-cristh/`). Sin framework de UI.
- Tipografía editorial `'Lora', Georgia, serif` (Google Fonts con `display=swap`) para texto y `ui-monospace, Consolas, monospace` para código y diagramas.
- JavaScript mínimo: `src/lang.js` (idioma `es`/`en`, tema `light`/`dark` y arrastre horizontal en `<pre>`) y `src/contact.js` (formulario `mailto`).
- Lint con Oxlint; deploy con GitHub Actions a GitHub Pages.

## Comandos

Todos desde `portafolio-cristh/`:

- Instalar: `npm install` (o `pnpm install`; el CI usa `package-lock.json`)
- Dev: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Test: no hay suite automatizada; se verifica con `npm run lint`, `npm run build` y revisión visual (desktop y móvil `375px`).

## Mapa

- `portafolio-cristh/*.html`: secciones (`index`, `proyectos`, `sobre-mi`, `notas` [Blog], `404`), notas técnicas (`nota-<slug>.html`) y posts largos (`post-<slug>.html`). Cada página nueva se añade a `pages` en `portafolio-cristh/vite.config.js`.
- `portafolio-cristh/src/styles.css`: todos los estilos (paleta claro/oscuro con `:root[data-theme='dark']`, barra superior de una fila, pill de idioma, toggle de tema, infobox, `.toc` estilo Wikipedia, `.compare`, `.sidebar-note`, `.discuss`, figuras estilo periódico y trayectoria).
- `portafolio-cristh/src/lang.js`: persiste idioma (`portfolio-language`) y tema (`portfolio-theme`) en `localStorage`, y habilita arrastre horizontal con mouse en bloques `<pre>`.
- `portafolio-cristh/src/assets/previews/`: capturas de proyectos a color (zoom suave al pasar el mouse).
- `blog/notes/{spanish,english}/*.md`: versiones Markdown de las notas técnicas, separadas por idioma.
- `blog/post/{spanish,english}/*.md`: versiones Markdown completas de los posts largos (con Mermaid y bloques de código), separadas por idioma y listas para reutilizar en Medium/LinkedIn/GitHub.
- `.github/workflows/deploy.yml`: build y deploy a Pages en cada push a `main`.

## Reglas del proyecto

- Sin dependencias nuevas sin justificar: el sitio es HTML y CSS propios.
- Todo texto visible va dentro de `<span lang="es">…</span><span lang="en">…</span>` (o bloques con `lang`), siempre en ambos idiomas (`es`/`en`).
- **Tono y voz (estilo editorial sobrio tipo Chip Huyen):**
  - Cercano, tranquilo y directo (desarrollador de software, enfoque backend). Evitar negritas de marketing en la Home; dejar que los enlaces verificables guíen la lectura.
  - No incluir edad, etiquetas CEFR como `B1` ni promesas futuras (ej. exámenes aún no rendidos). Mostrar solo trabajo entregado y verificable.
  - En `proyectos.html`, mantener solo proyectos terminados o con ingeniería propia defendible, destacando primero "Mi mayor aporte" y la parte propia en negrita en el diagrama `.flow`.
- **Cabecera y navegación:**
  - Barra superior limpia en una sola fila: nombre a la izquierda (enlace a `index.html`) y a la derecha `Proyectos · Sobre mí · Blog · CV · 🌐 English/Español (pill) · tema claro/oscuro`.
  - En móvil (`≤ 700px`), el menú `<nav>` debe mantenerse **siempre en una sola fila horizontal** (`flex-wrap: nowrap; overflow-x: auto`) sin que ningún botón caiga a una segunda línea ni desborde la página.
- **Modo oscuro y responsive:**
  - Toda nueva componente debe usar variables CSS (`--paper`, `--ink`, `--muted`, `--line`, `--box`, `--surface`, `--accent`) para verse bien en claro y oscuro sin colores hardcodeados.
  - En móvil nada puede tapar contenido ni desbordar horizontalmente (`docScrollW === innerWidth`). Los `.compare__toggle label` nunca deben partirse en dos líneas (`display: inline-block; white-space: nowrap`) y los `<pre>` deben permitir scroll horizontal táctil y arrastre con mouse.
- `portafolio-cristh/vite.config.js` usa `base: '/portafolio-cristhnk/'`; no cambiarla sin revisar el deploy.
- No commitear `dist/`, `node_modules/` ni lockfiles generados localmente que no use el CI (el workflow usa `package-lock.json`).

## Reglas del Blog (Notas y Posts)

- El Blog (`notas.html`) se organiza en dos subsecciones: **Notas** (aprendizajes técnicos del trabajo y proyectos) y **Posts** (versiones extendidas de publicaciones de LinkedIn/Medium).
- **Organización obligatoria de publicaciones en el repo (`blog/`):**
  - Toda publicación (nota o post, actual o futura) **debe** vivir en la carpeta raíz `blog/`, separada estrictamente por tipo e idioma:
    - Notas técnicas: `blog/notes/spanish/<slug>.md` y `blog/notes/english/<slug>.md` (solo notas).
    - Posts largos: `blog/post/spanish/<slug>.md` y `blog/post/english/<slug>.md` (solo posts).
  - Usar siempre el mismo `<slug>.md` en `spanish/` y `english/`, y mantener los enlaces cruzados relativos dentro del mismo idioma.
  - Nunca guardar publicaciones fuera de `blog/` (por ejemplo, no usar `docs/posts/`), ni mezclar notas con posts ni ambos idiomas en un mismo archivo Markdown.
  - Al crear o editar una nota/post en `portafolio-cristh/nota-<slug>.html` o `portafolio-cristh/post-<slug>.html`, actualizar siempre sus dos archivos espejo (`spanish/` y `english/`) en `blog/`.
- **Estructura obligatoria de cada artículo (`nota-*.html` y `post-*.html`):**
  - Tabla de contenido estilo Wikipedia (`.toc`) al inicio de cada idioma (`<article lang="es">` y `<article lang="en">`) con `id`s únicos por idioma (`es-*` / `en-*`) y enlace de regreso `← Blog`.
  - Incluir al menos un elemento concreto de ingeniería: bloque de código/SQL/contrato en `<pre><code>`, diagrama de flujo (`.flow` o ASCII/secuencia en `<pre>`) o comparador interactivo (`.compare`).
  - Estándar editorial tipo Chip Huyen: respaldar argumentos con números o cálculos concretos, casos reales vividos, trade-offs explícitos (usando `.sidebar-note` en HTML o blockquote en Markdown) y enlaces a fuentes externas o a otras notas/posts del propio blog.
  - Cerrar con el bloque `.discuss` enlazando a LinkedIn para concentrar comentarios y debate sin añadir backend.
- **Features futuras planificadas (cuando aporten valor real):**
  - Comentarios embebidos con **Giscus** (respaldados por GitHub Discussions, sin base de datos propia) si se busca interacción directa en el sitio.
  - **1–2 micro-tools open-source** propios en GitHub (utilidades reales en Python/CLI/agentes) enlazadas desde la Home y Proyectos.
  - **Newsletter / Substack** cuando exista una cadencia constante de publicación mensual.
  - Enlaces directos al post específico de LinkedIn en cada `.discuss` una vez publicado.

## Pull requests e issues

- Rama desde `main` con prefijo de tipo: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/` + descripción corta.
- Título en Conventional Commits; descripción con `.github/pull_request_template.md` (Context, Solution, Impact, Validation, Rollout and rollback, Checklist).
- PR pequeño: un objetivo y < ~400 líneas. Draft si no está listo; revisión con el checklist completo.
- Al menos una aprobación; nunca push directo a `main`. Sin force-push durante la revisión. Merge con squash y borra la rama.
- Issues con las plantillas de `.github/ISSUE_TEMPLATE/` (bug report, feature request); el PR los cierra con `Closes #N`.

## Contexto

- Arquitectura: `docs/arquitectura.md`
- Decisiones: `docs/decisiones.md` (añade una entrada al tomar una decisión relevante)
