# Portafolio — Cristhian Nunoncca Kuriaki

Portafolio personal de un software engineer especializado en backend, IA y cloud: presentación, proyectos y contacto, en español e inglés.

<p align="center">
  <img src="assets/portafolio.png" width="200" height="200" alt="Logo del portafolio">
</p>

## Características

- Estilo de estudio inspirado en antfood.com: fondo negro, tipografía grotesca grande y animaciones propias.
- Carrusel de proyectos con diagramas animados del trabajo real, en el color de cada empresa o hackathon.
- Índices de proyectos y blog en cuadrícula filtrable, con página de detalle para cada proyecto y artículo.
- Bilingüe (español/inglés); la elección se recuerda entre páginas.
- Sitio estático rápido, sin backend ni framework de UI.

## Requisitos

- Node.js 22
- pnpm

## Instalación

```bash
cd portafolio-cristh
pnpm install
```

## Uso

```bash
pnpm dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173/portafolio-cristhnk/`) y navega con los enlaces superiores.

Para generar la versión publicable:

```bash
pnpm build
```

## Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca en modo desarrollo |
| `pnpm build` | Genera el build de producción |
| `pnpm lint` | Revisa el código con Oxlint |
| `pnpm preview` | Sirve el build localmente |

## Documentación

- Arquitectura: `docs/arquitectura.md`
- Decisiones: `docs/decisiones.md`
- Reglas para agentes: `AGENTS.md`

## Contribuir

1. Crea una rama desde `main` con prefijo de tipo (`feat/`, `fix/`, `chore/`, `docs/`, `refactor/`).
2. Haz el cambio más pequeño que resuelva el problema y verifica con `pnpm build`.
3. Abre la PR con la plantilla del repo y título en Conventional Commits.
