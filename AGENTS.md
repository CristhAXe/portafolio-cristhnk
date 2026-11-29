# Portafolio de Cristhian Nunoncca Kuriaki

Portafolio personal publicado en GitHub Pages, estilo blog: inicio (bio y contacto), proyectos, sobre mí, notas técnicas; en español e inglés.

## Stack

- HTML y CSS estáticos, multipágina, construidos con Vite 8 (en `portafolio-cristh/`). Sin framework de UI.
- JavaScript mínimo: `src/lang.js` (idioma) y `src/contact.js` (formulario `mailto`).
- Lint con Oxlint; deploy con GitHub Actions a GitHub Pages

## Comandos

Todos desde `portafolio-cristh/`:

- Instalar: `pnpm install`
- Dev: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Test: no hay suite automatizada; se verifica con `pnpm build` y revisión visual

## Mapa

- `portafolio-cristh/*.html`: una página por sección (`index`, `proyectos`, `sobre-mi`, `notas`) y una por nota (`nota-<slug>.html`). Cada página nueva se añade a `pages` en `vite.config.js`.
- `portafolio-cristh/src/styles.css`: todos los estilos (idioma, infobox, figuras estilo periódico, diagrama de trayectoria, notas).
- `portafolio-cristh/src/lang.js`: muestra `es`/`en` con radios y lo persiste en `localStorage`.
- `portafolio-cristh/src/assets/previews/`: capturas de proyectos (se ven en blanco y negro por CSS).
- `.github/workflows/deploy.yml`: build y deploy a Pages en cada push a `main`

## Reglas del proyecto

- Sin dependencias nuevas sin justificar: el sitio es HTML y CSS propios.
- Todo texto visible va dentro de `<span lang="es">…</span><span lang="en">…</span>` (o bloques con `lang`).
- Todo texto visible va en ambos idiomas (`es`/`en`).
- En móvil nada puede tapar contenido: los elementos decorativos van en flujo o con espacio reservado, nunca absolutos sobre texto.
- `vite.config.ts` usa `base: '/portafolio-cristhnk/'`; no cambiarla sin revisar el deploy.
- No commitear `dist/`, `node_modules/` ni lockfiles generados localmente que no use el CI (el workflow usa `package-lock.json`).

## Pull requests e issues

- Rama desde `main` con prefijo de tipo: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/` + descripción corta.
- Título en Conventional Commits; descripción con `.github/pull_request_template.md` (Context, Solution, Impact, Validation, Rollout and rollback, Checklist).
- PR pequeño: un objetivo y < ~400 líneas. Draft si no está listo; revisión con el checklist completo.
- Al menos una aprobación; nunca push directo a `main`. Sin force-push durante la revisión. Merge con squash y borra la rama.
- Issues con las plantillas de `.github/ISSUE_TEMPLATE/` (bug report, feature request); el PR los cierra con `Closes #N`.

## Contexto

- Arquitectura: `docs/arquitectura.md`
- Decisiones: `docs/decisiones.md` (añade una entrada al tomar una decisión relevante)
