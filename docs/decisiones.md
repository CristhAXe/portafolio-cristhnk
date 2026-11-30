# Decisiones

## 2026-11-26 · Contexto del proyecto en el repo

- **Contexto**: las PR se abrían sin plantilla y el repo no tenía `AGENTS.md` ni memoria escrita.
- **Decisión**: versionar `AGENTS.md`, `docs/` y las plantillas de PR/issues en `.github/`, siguiendo la skill `contexto-proyecto`.
- **Alternativas descartadas**: documentar solo en el README (mezcla público humano y reglas para agentes).

## 2026-11-29 · Página única, casos de estudio y animaciones por scroll en CSS

- **Contexto**: la revisión del portafolio (skill portfolio-review) mostró que la home no tenía pruebas y que el trabajo profesional (NEX.IA, Functional Neuro Lab) estaba enterrado en "Sobre mí".
- **Decisión**: una sola página (hero con resultados → proyectos → sobre mí → contacto). NEX.IA y Functional Neuro Lab pasan a ser los casos 01 y 02. AI Guestbook va a Estudios; MindVault y Pig Save salen. Animaciones con `animation-timeline` en CSS, sin JS ni dependencias.
- **Alternativas descartadas**: mantener cuatro vistas por hash (cada clic reinicia el recorrido); librerías de animación JS (dependencia innecesaria para lo que CSS ya resuelve).

## 2026-11-29 · Notas técnicas dentro del portafolio

- **Contexto**: en backend, lo que convence a un tech lead es ver cómo piensas, no el diseño del sitio.
- **Decisión**: una sección de notas técnicas con vista propia por hash (`#notas/<slug>`), sin router ni MDX. La primera es la de Functional Neuro Lab (5 s → 0,1 s).
- **Alternativas descartadas**: blog externo (dispersa al reclutador); MDX o un router (dependencias para una sola nota).

## 2026-11-29 · La versión sencilla pasa a ser el portafolio principal

- **Contexto**: la versión estilo blog (inspirada en huyenchip.com) comunica mejor quién es el autor; la revisión pedía recuperar las cifras concretas en los proyectos.
- **Decisión**: el sitio pasa a HTML y CSS estáticos multipágina con Vite. Se elimina React (queda en el historial, commit `41ccb59`). Los proyectos recuperan las cifras, llevan esquema de arquitectura y capturas en blanco y negro estilo periódico; la nota técnica vive en el mismo sitio y estilo.
- **Alternativas descartadas**: mantener las dos versiones (compiten entre sí y duplican contenido); mantener React solo para la nota (una dependencia grande para una página).

## 2026-11-29 · Proyectos como panel de mercado

- **Contexto**: la página de proyectos era mucho texto plano; un reclutador busca primero la cifra y el rol.
- **Decisión**: cada proyecto es una tarjeta-cotización (indicador, variación, gráfico pequeño) y el texto largo pasa a pestañas dentro de «Abrir caso». Los gráficos solo usan datos verificables (antes/después, 5/5 libros, puestos, aforo); no se inventan series. Filtros y pestañas sin JS (`:has`), sin dependencias.
- **Alternativas descartadas**: librería de gráficos (peso y dependencia para cuatro gráficos estáticos); estilo agencia con vídeo y WebGL tipo antfood.com (rompe la carga ligera del sitio).
