# Portafolio de Cristhian Nunoncca Kuriaki

Portafolio personal publicado en [Cloudflare Workers](https://portafolio-cristhnk.znkcristh.workers.dev/), con estilo de estudio inspirado en [antfood.com](https://www.antfood.com/): fondo negro, tipografía grotesca grande, carrusel de proyectos animado, stack con un carrusel de logos y el detalle por categorías, blog y páginas de detalle; en español e inglés.

## Stack

- HTML y CSS estáticos, multipágina, construidos con Vite 8 (en `portafolio-cristh/`). Sin framework de UI ni dependencias de runtime.
- Tipografía `'Inter Tight'` (Google Fonts con `display=swap`) para texto y `ui-monospace, Consolas, monospace` para código, diagramas y el log del hero.
- JavaScript mínimo en `src/main.js`: idioma, menú móvil, historial de commits del hero, carrusel de proyectos, carrusel del stack, arrastre de tarjetas, filtros, copiar correo, aparición al hacer scroll. `src/city.js` (Contacto) y `src/foot.js` (marcador del pie) se cargan aparte, al acercarse.
- Lint con Oxlint; deploy en Cloudflare Workers, conectado al repo.

## Comandos

Todos desde `portafolio-cristh/`:

- Instalar: `npm install` (o `pnpm install`; el CI usa `package-lock.json`)
- Dev: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Test: no hay suite automatizada; se verifica con `npm run lint`, `npm run build` y revisión visual en escritorio (`1440px`) y móvil (`375px`).

## Mapa

- `portafolio-cristh/index.html`: home. Hero con historial de commits personal, cinta de roles, Experiencia (un bloque `.job` por empleo con sus cifras), Proyectos (carrusel de destacados), Recomendaciones, Sobre mí, Blog y Stack.
- `portafolio-cristh/proyectos.html`: cuadrícula filtrable de hackathons y proyectos propios. El trabajo en empresas no va aquí: vive en Experiencia.
- `portafolio-cristh/proyecto-<slug>.html`: detalle de cada proyecto, con portada animada, ficha lateral y contenido completo.
- `portafolio-cristh/blog.html`: índice del blog en cuadrícula filtrable.
- `portafolio-cristh/nota-<slug>.html` y `post-<slug>.html`: artículos completos.
- `portafolio-cristh/404.html`: se sirve en cualquier ruta, así que sus enlaces internos son absolutos (`/index.html`).
- Cada página nueva se añade a `pages` en `portafolio-cristh/vite.config.js`.
- Cada página lleva su propio `<title>`, `description`, `og:title`, `og:description`, `og:url` y `canonical` (artículos con `og:type` `article`), y se añade a `portafolio-cristh/public/sitemap.xml`. El 404 va con `noindex`. La home tiene el JSON-LD `Person`.
- `portafolio-cristh/src/styles.css`: todos los estilos. Arriba están la paleta, la escala tipográfica y los componentes.
- `portafolio-cristh/src/main.js`: todo el JS. Cada bloque comprueba que su elemento exista antes de activarse.
- `portafolio-cristh/src/foot.js`: el marcador de puntos del pie (`.foot`): hora de Arequipa, diferencia con el visitante y la prueba de cada rol o enlace.
- `portafolio-cristh/src/city.js`: la ciudad de caracteres de Contacto (`.city`). Lee `assets/contacto/arequipa.webp` y la convierte en símbolos.
- `portafolio-cristh/src/assets/`: una carpeta por sección donde se usa cada archivo; todas las imágenes en WebP y los iconos en SVG.
  - `sobre-mi/`: retrato y fotos del carrusel de Sobre mí (programas y eventos, WebP ≤ 1100 px).
  - `proyectos/logos/`: logos de empresas y hackathons (carrusel de la home, índice y detalle de proyectos).
  - `proyectos/capturas/`: capturas de los proyectos y el GIF del gato de Michi Teach.
  - `stack/`: iconos SVG de la sección Stack.
  - `contacto/`: Arequipa en líneas blancas sobre negro; es la fuente de `city.js`, no se muestra tal cual.
  - `notas/`: dibujos de las tarjetas de Notas y criterio técnico (WebP ≤ 1100 px). Las ideas ya usadas están en `docs/dibujos-notas.md`.
- `portafolio-cristh/public/favicon.svg`: la marca, una C que abraza a la n con el punto rojo en la abertura (Cristhian Nunoncca). `favicon.ico` (16, 32 y 48 px) y `apple-touch-icon.png` (180 px, cuadrado) salen de ese SVG; si cambia, se regeneran los dos.
- `portafolio-cristh/public/compartir/og-image.png`: imagen de vista previa al compartir el enlace (PNG a propósito: LinkedIn y WhatsApp no siempre muestran WebP).
- `blog/notes/{spanish,english}/*.md` y `blog/post/{spanish,english}/*.md`: versiones Markdown de cada artículo, separadas por idioma.
- `.github/workflows/redirect.yml` y `.github/redirect.html`: GitHub Pages ya no publica el sitio; solo envía cada dirección antigua a la misma página en Cloudflare.

## Reglas de diseño

- **Dibujos de notas:** a lápiz de carbón, y la lámina tiene que hacer entender el post de un vistazo, sin tener que adivinarla. Rara e interesante, no una escena típica de IA ni un diagrama vacío. Máximo 3 formas, mejor 2, y cada forma grande: el patrón no se miniaturiza ni se esconde en una esquina. Sin texto, sin flechas, sin lápices, reglas, manos ni objetos realistas. Antes de generar una lámina, lee `docs/dibujos-notas.md` y no repitas una idea, una forma ni un recurso que ya esté ahí. Cuando la lámina quede aceptada, anota en ese archivo el dibujo, la idea y las formas.
- **Paleta:** solo modo oscuro. Variables `--bg #000`, `--fg #fff`, `--muted #878787`, `--line`, `--line-soft`, `--charcoal #151515`, `--glass` y `--accent #f00`. Superficies y velos: `--fg-soft`, `--surface`, `--surface-strong`, `--surface-hover`, `--glass-shine`, `--track` (carril de barras de progreso), `--scrollbar`, `--scrim`, `--scrim-soft`, `--solid`, `--paper` (fondo de las láminas), `--dot` y `--node`. El rojo es el único acento global (dos puntos del reloj del pie, cursor, errores y hover de «Leer…»): `--accent` para formas, `--accent-text` para texto y `--focus` para el anillo de foco. El texto secundario sobre el color de un proyecto usa `--on-tint-muted`; sobre el rojo del pie, `--on-accent` y `--on-accent-muted`. Nada de colores sueltos fuera de las variables, salvo los `--brand` de los iconos. Se respetan `prefers-reduced-transparency` (barra opaca), `prefers-contrast: more` y `forced-colors`.
- **Color por proyecto:** cada proyecto o artículo define `--tint` con el color de su logo: JMR `#286955`, Ruiz Santamaría `#0f6fa8`, The Next Craft `#6f7f6c` y Realtime `#f74d03`. De ahí salen el fondo de su tarjeta, el brillo del logo y `--hue`, que colorea los diagramas. Un diagrama nunca usa colores que desentonen con su logo.
- **Tarjeta destacada de la home:** la de Michi Teach e incloudy es la pauta. Foto a sangre (`.slide__bg`, `object-fit: cover`, `object-position: top`) que cubre la tarjeta entera en PC y en móvil: el padding no puede dejar franjas de un solo color. La foto va multiplicada sobre el degradado del logo (`opacity` alta, cerca de `0.88`, `mix-blend-mode: multiply`, sin máscara que abra un hueco). Ese degradado es el publicado: radial en `12% 18%` con `--tint` al 55 % y lineal `135deg` de `--tint` al 22 % mezclado con `--charcoal` hasta `--charcoal` al 70 %. Encima, el mismo color más oscuro solo donde hay texto (logo, frase, cifra y pie), semitransparente para que la foto se siga viendo. Si la captura tiene márgenes claros, se encuadra para que no queden bandas planas. En móvil no asoma la carta de atrás (`--stack-x: 0`), la cifra va en columna, el hackathon en su línea y las barras `01`/`02` ocupan el ancho de la tarjeta.
- **Escala tipográfica:** usa siempre las variables `--fs-*`; no pongas `font-size` sueltos (tampoco en `px`, `rem` o `em`, ni en código: `pre`, `code` y `.flow` usan `--fs-sm`). La única excepción es el texto de los diagramas SVG (`.fx`), que se mide en unidades del `viewBox`. Cada escalón tiene un uso fijo en todo el sitio (home, proyectos, blog, notas y posts):
  - **Gran formato** (único con tamaño propio): titular del hero, títulos de página (`.doc__title`, `.blog__title` y, en PC, el `h1` del artículo), cifras grandes (`.big-metric`), los roles y enlaces del pie (`.foot__big`), el nombre del proyecto en su tarjeta (`.work .slide__client`) el de la empresa en su tarjeta de Experiencia (`.job__company`) y «Hablemos.» en Contacto (`.city__call`).
  - `--fs-2xl`: títulos de sección (`.section-head h2` y su subtítulo, `.prose h1`) y los enlaces del menú móvil a pantalla completa.
  - `--fs-xl`: cifras de apoyo (`.about__facts dt`, `.prose .stats strong`).
  - `--fs-lg`: entradillas (`.hero__sub`, `.doc__lead`, `.prose .lede`, `.about__lead`, `.blog__intro`), subtítulos de artículo (`.prose h2`), títulos de tarjeta y de empleo, nombre de la empresa y frase de cada proyecto.
  - `--fs-md`: texto corrido (`.prose`, `.about__text`), listas de Sobre mí, etiquetas bajo una cifra, y stack, tipo y periodo de cada proyecto.
  - `--fs-base`: texto secundario: metadatos, notas (`.sidebar-note`), índice (`.toc`), pies de foto, etiquetas de tarjeta y el cargo.
  - `--fs-sm`: menú en tablet, botones en móvil, chips, filtros y código. `--fs-xs`: microetiquetas, legal y el historial de commits del hero.
  - Ningún texto que se lea como contenido baja de `--fs-base`. En PC (≥ 1101 px) los botones `.pill` van en `--fs-md` y la barra superior lleva el nombre en `--fs-lg` y el menú en `--fs-md`; en tablet vuelven a `--fs-md` / `--fs-sm` para que quepan.
- **Botones y etiquetas:** las acciones son botones blancos sólidos (`.pill`), y los enlaces llevan `→`. Las etiquetas de tipo son icono + texto (`.slide__kind`: maletín para «Trabajo», personas para «Proyecto en equipo»). No uses bordes blancos finos de 1 px en cápsulas: se pixelan.
- **Barra superior:** en escritorio, el nombre a la izquierda («Cristhian Nunoncca» en blanco y «Kuriaki» en gris) y, a la derecha, el menú y el botón de idioma sobre cristal oscuro. El menú termina en «Escríbeme» (`.bar__cta`, blanco sólido), la única acción de la barra, que lleva a Contacto. En móvil (`≤ 700px`), solo el nombre, la cápsula «Menú» (abre el menú a pantalla completa) y el globo de idioma.
- **Contacto (`.city`):** sección propia antes del pie, nunca mezclada con él. Texto a la izquierda y, a la derecha, Arequipa (Misti y Plaza de Armas) hecha con símbolos de código: borrosa detrás del texto y nítida hacia la derecha; en móvil, la ciudad va arriba. Los muros de la catedral dicen «hablemos». Rojo solo en la luz del puntero, las ventanas, el filo del saludo y lo que subraya. El contacto va en `em` sobre `--fs-closing`, con tope en 1440p: botones y enlaces no pasan de `--fs-md`, para no desentonar con las demás secciones; solo la ciudad sigue creciendo. El titular es una pregunta chica (`.city__ask`) y «Hablemos.» en gran formato (`.city__call`), siempre mayor que los roles y enlaces del pie. El saludo (`.city__message`, uno por página) es el texto con el que se abren WhatsApp y Gmail: nombra en `<b>` lo que se está viendo y no supone para qué escriben. Sin cajas ni burbujas. Debajo, dos acciones a la misma altura: WhatsApp en blanco y el correo en una cápsula partida (`.city__mail`): la dirección abre Gmail y el icono la copia. Una página nueva define el suyo, y «Escríbeme» baja al contacto de la misma página. El usuario de WhatsApp va en `WHATSAPP` (`src/main.js`), sin «@»; vacío, el botón no sale. Con `prefers-reduced-motion` queda quieta.
- **Pie (`.foot`):** un marcador de puntos con la hora de Arequipa y la diferencia con el visitante; debajo, los tres roles, «Más de mí» (CV, LinkedIn y GitHub, en ese orden) y la base. Sin frase de cierre: «Hablemos.» ya cierra la página. Al señalar un rol, el marcador escribe su prueba y el enlace lleva a su `proyecto-<slug>.html`. El punto inferior del reloj crece hasta cubrir el pie de rojo y todo pasa a negro: es el único lugar donde el rojo llena una superficie. Las pruebas van en el HTML, dentro de cada enlace (`<b>` lo que escribe el marcador, `<i>` la explicación), cortas y ya publicadas en el sitio; si una cifra cambia, se cambia en las 11 páginas. En táctil, un rol se muestra con el primer toque y se abre con el segundo; CV, LinkedIn y GitHub se muestran y se abren solos. En móvil la explicación va debajo del marcador, para que la barra fija no la tape. No repite la navegación. `blog.html` tiene su propio pie (`.ed__foot`).
- **Carruseles con barra:** los proyectos y los momentos de Sobre mí usan el mismo componente (`.slider[data-duration]` + `.slider__pages` dentro de la imagen). En Proyectos cada tramo lleva su número (`01`, `02`…); el de momentos no, y lleva una línea de contexto bajo cada foto.
- **Animación:** todo es CSS, SVG o canvas propio, sin librerías. Respeta `prefers-reduced-motion`. El carrusel de proyectos no se pausa con el mouse, solo fuera de pantalla o con su botón mínimo de pausa (`.slider__toggle`, también en el de momentos); el carrusel del stack sí se pausa con el mouse.
- **Stack:** un solo carrusel con las ~12 tecnologías centrales; «Ver todo el stack» (`<details class="stack__all">`, sin JS) despliega todo por categorías (lenguajes y backend, datos, IA aplicada, frontend y apps, cloud y entrega, herramientas). Debajo, «Habilidades» en una fila de texto que gira (`.logos--text`): solo habilidades técnicas o de método que el portafolio respalda; las blandas se muestran en la historia (cocina, hackathons, Crea+), no en la lista. Una tecnología nueva se añade en su categoría y, si es central, también al carrusel.
- **Móvil:** nada puede desbordar horizontalmente (`docScrollW === innerWidth`). En las tarjetas del carrusel, los diagramas completos se sustituyen por `.mflow` (3 pasos grandes) y la cifra va en una sola línea. En tablet (701–1100 px), la tarjeta de Michi Teach también usa `.mflow` (en vertical) en lugar del diagrama.

## Reglas de contenido

- Sin dependencias nuevas sin justificar: el sitio es HTML y CSS propios.
- Todo texto visible va dentro de `<span lang="es">…</span><span lang="en">…</span>` (o bloques con `lang`), siempre en ambos idiomas. El idioma se cambia con el atributo `lang` de `<html>` y se guarda en `localStorage` (`portfolio-language`).
- **Tono:** cercano, directo y sobrio. El enfoque es mejora continua e implementaciones cuidadas, no «backend perfecto». Muestra solo trabajo entregado y verificable, sin edad ni promesas futuras. Idiomas (confirmados por Cristhian): español nativo e inglés B1.
- **Cargo:** Software Engineer, el más reciente: JMR Consulting, por contrato, de sep 2026 a ene 2027. «Software Developer Intern» solo para Functional Neuro Lab.
- **Roles buscados:** exactamente estos tres, con el mismo texto en la cinta del hero, el footer, el CV y LinkedIn: Backend Engineer (Python), Software Engineer y AI Application Engineer. La modalidad (Remoto / Híbrido) va aparte, no como rol.
- **Recomendaciones (`.rec`):** solo textos reales, publicados por su autor en LinkedIn y con su permiso. El original va completo y sin retoques; la versión en el otro idioma se marca como traducida. En blanco (`<b>`), una o dos frases: lo que un recruiter debe recordar; el resto, en gris. Sin caja y a todo el ancho: una línea arriba; a la izquierda, la comilla de puntos y, abajo, nombre (`--fs-lg`), cargo, relación, fecha y enlace al perfil (`--fs-md`); a la derecha, el texto en `--fs-lg`. Una por fila, la más relevante primero; máximo 3.
- **Sin repeticiones:** dentro de cada proyecto, cada dato aparece una sola vez. La descripción dice qué es, la cifra el resultado, el título la mejora concreta y la línea de fecha tu rol.

## Proyectos

- **Experiencia y Proyectos van separados.** Un empleo es una tarjeta `.job` en la sección Experiencia de `index.html`, con el degradado de las tarjetas de proyecto según su `--tint`, el logo a la izquierda (`.job--light` si el logo tiene fondo blanco) y a la derecha, compacto: cargo y periodo, empresa en gran formato, proyecto con su frase (`.job__project`, `--fs-lg`), 1–3 impactos (cifra en `--fs-xl`, texto corto en `--fs-md`), los logros clave del CV en `.job__highlights` (palabra clave en negrita, `--fs-md`, sin repetir las cifras), stack y el botón «Ver caso» a su `proyecto-<slug>.html`. El más reciente primero. Proyectos son hackathons y proyectos propios.
- Para añadir un proyecto (no un empleo):
  - añade una tarjeta en `proyectos.html` con `data-tags` (`team`/`personal` y áreas `backend`, `data`, `ai`);
  - si es destacado (máximo 4), añade su tarjeta (`.slide`) en el mazo de `index.html` con la pauta de «Tarjeta destacada de la home»: logo, `--tint`, foto a sangre, degradado de esa paleta y cifra; el texto va encima del visual con la jerarquía de la escala: nombre en gran formato, empresa y frase en `--fs-lg`, stack, tipo y periodo en `--fs-md`, cargo en `--fs-base`;
  - añade una página `proyecto-<slug>.html`;
  - enlaza la página desde el carrusel y, si suma tecnologías, añádelas al stack.
- Cada detalle de proyecto usa la misma escala que los artículos (texto en `--fs-md`, entradilla en `--fs-lg`, ficha lateral con etiquetas en `--fs-base` y valores en `--fs-md`) y lleva:
  - «Mi mayor aporte»;
  - cifras;
  - Problema y Resultado;
  - «Lo que hice»;
  - el flujo interactivo con tu parte resaltada;
  - la ficha lateral: empresa o hackathon, rol, periodo, stack y enlaces internos (p. ej., la nota técnica);
  - si hay demo, video o repositorio público, van como botones `.pd__actions` bajo la entradilla (principal `.pill`, el resto `.pill--ghost`), no en la ficha;
  - «Siguiente proyecto».

## Blog (notas y posts)

- **Tipos:** el blog tiene **Notas** (aprendizajes técnicos del trabajo y proyectos) y **Posts** (versiones extendidas de publicaciones de LinkedIn/Medium), filtrables en `blog.html`.
- **Ubicación en el repo:** toda publicación vive también en `blog/`, separada por tipo e idioma.
  - Notas: `blog/notes/spanish/<slug>.md` y `blog/notes/english/<slug>.md`.
  - Posts: `blog/post/spanish/<slug>.md` y `blog/post/english/<slug>.md`.
  - Usa el mismo `<slug>` en ambos idiomas y no mezcles tipos ni idiomas en un archivo.
- **Sincronía:** al crear o editar `nota-<slug>.html` o `post-<slug>.html`, actualiza sus dos espejos Markdown y su tarjeta en `blog.html` (y en la sección Blog de `index.html` si aparece). En la home van las más recientes primero, con un máximo de 3 tarjetas visibles y el botón «Ver más» debajo hacia el blog.
- **Tamaños:** cada artículo sigue la escala tipográfica de las reglas de diseño (texto en `--fs-md`, entradilla y subtítulos en `--fs-lg`, notas, índice y metadatos en `--fs-base`, código en `--fs-sm`).
- **Estructura de cada artículo:**
  - «← Blog» y el título;
  - la misma lámina de `src/assets/notas/` completa (`4:3`, sin recortes) en `.doc__hero`. En móvil el título y la lámina van compactos, uno bajo el otro, y debajo la fecha y la lectura. En PC la portada ocupa la pantalla: título a la izquierda y lámina a la derecha con su margen lateral. El texto empieza debajo;
  - debajo (`.doc__facts`): fecha y tiempo de lectura;
  - `.lede`;
  - índice `.toc` con `id`s únicos por idioma (`es-*` / `en-*`);
  - al menos un elemento de ingeniería (`<pre><code>`, `.flow` o `.compare`);
  - trade-offs en `.sidebar-note`;
  - el bloque `.discuss` con enlace a LinkedIn;
  - «Siguiente artículo».
- **Estándar editorial:** números o cálculos concretos, casos reales, trade-offs explícitos y enlaces a fuentes o a otros artículos del sitio.

## Despliegue

- **Cloudflare Workers** es el sitio principal: cada push a `main` construye con `portafolio-cristh/wrangler.jsonc` y publica solo `dist/`, en la raíz del dominio. `canonical`, `og:url` y el sitemap van sin `.html`, como los sirve Cloudflare. Si cambia el dominio, se cambia en todas las páginas, `robots.txt`, `sitemap.xml` y `.github/redirect.html`. Nunca se sube la carpeta del código: sin construir fallan el favicon, la ciudad de Contacto y todo lo de `public/`.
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
- Dibujos de notas: `docs/dibujos-notas.md` (léelo antes de generar una lámina y anota ahí la idea aceptada)
