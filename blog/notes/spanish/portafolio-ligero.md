# Un portafolio de menos de 10 KB por página

> *Por qué cambié una SPA en React por HTML y CSS estáticos, y qué gané en el camino.*

## Contenido

1. [Contexto](#contexto)
2. [La decisión](#la-decisión)
3. [Cómo funciona por dentro](#cómo-funciona-por-dentro)
4. [Las imágenes](#las-imágenes)
5. [El trade-off](#el-trade-off)
6. [Resultado](#resultado)
7. [Lo que me llevo](#lo-que-me-llevo)

---

## Contexto

Mi portafolio era una SPA en React con animaciones, tarjetas y capturas en color. Funcionaba, pero para contar quién soy y qué he construido no hacía falta un framework: hacía falta texto claro y rápido.

| Enfoque | Cómo carga | Resultado |
| :--- | :--- | :--- |
| **SPA en React** | Descarga bundle de React + router + dependencias antes de pintar texto; cada toggle hidrata estado | >150 KB de JS/assets para texto estático |
| **HTML + CSS estáticos** | HTML directo + 1 CSS + <1 KB gzip de JS; idioma y modo oscuro resueltos en CSS antes del primer pintado | Páginas de ~4–7 KB gzip y primer pintado en ~0,1 s |

## La decisión

Lo reescribí como un sitio **estático multipágina** con Vite: HTML propio, un solo archivo CSS con tipografía editorial (`Lora` con `display=swap`) y menos de 1 KB gzip de JavaScript. Quité React, TypeScript y sus dependencias de runtime.

## Cómo funciona por dentro

El idioma se alterna sin framework usando dos `<input type="radio">` y el selector [`:has()` de CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/:has). Un script de una línea en `<head>` lee `localStorage` y aplica idioma y tema claro/oscuro antes del primer pintado para que nunca parpadee:

```css
/* Alternancia de idioma en CSS puro (sin framework ni re-render) */
body:has(#lang-es:checked) [lang='en'],
body:has(#lang-en:checked) [lang='es'] {
  display: none;
}
```

```js
/* Tema claro/oscuro sin flash (inline en <head>) */
var t = localStorage.getItem('portfolio-theme');
if (t === 'dark' || (!t && matchMedia('(prefers-color-scheme:dark)').matches))
  document.documentElement.dataset.theme = 'dark';
```

## Las imágenes

Las capturas se muestran en blanco y negro, estilo periódico. Si el navegador las iba a pintar en grises, no tenía sentido descargarlas en color: las convertí a **WebP en escala de grises** y a su tamaño real. Pasaron de 150 KB a **72 KB**. Con `width` y `height` en cada imagen, la página no salta al cargar (CLS 0).

## El trade-off

> **Qué pierdes al quitar un framework o generador de plantillas:** no hay componentes compartidos en tiempo de compilación, así que si cambia la barra de navegación hay que actualizar cada archivo `.html`. Con ~9 páginas es un costo mínimo (un reemplazo rápido) frente a mantener un ecosistema de dependencias; si el blog llegara a 50+ artículos, ahí sí tendría sentido pasar a un generador estático como Astro o Eleventy.

## Resultado

Las páginas de texto pesan **~4–7 KB gzip**, el JS total pesa **~1,6 KB (~0,8 KB gzip)** y el contenido principal aparece en ~0,1 s en local.

## Lo que me llevo

La herramienta tiene que ser proporcional al problema. Para un backend que vende rendimiento (como en [De 5 s a 0,1 s](dashboards-5s.md)), una web ligera también es una prueba.
