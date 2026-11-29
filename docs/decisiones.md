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
