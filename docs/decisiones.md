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

## 2026-11-30 · Versión 2 estilo estudio (antfood.com), en paralelo

- **Contexto**: la versión estilo Wikipedia/blog comunica bien el criterio, pero no impacta a primera vista a un recruiter.
- **Decisión**: una página nueva `v2.html` (con `src/v2.css` y `src/v2.js`) inspirada en antfood.com: fondo negro, tipografía grotesca (Inter Tight), hero con log de peticiones en vivo, carrusel de proyectos con barras de duración, rejilla de stack tipo "Highlighted Clients" y footer de columnas. Solo modo oscuro. Vive junto a la versión clásica hasta decidir cuál es la principal.
- **Alternativas descartadas**: reescribir `index.html` y `styles.css` (rompería notas y posts que dependen de ellos); librerías de carrusel como Swiper (lo resuelven ~40 líneas de JS y una animación CSS).

## 2026-11-30 · Versión 2: índice y detalle de proyectos y artículos

- **Contexto**: la home v2 enlazaba a las páginas clásicas (estilo Wikipedia) para ver un proyecto o leer una nota.
- **Decisión**: páginas v2 propias (`v2-proyectos.html`, `v2-proyecto-*.html`, `v2-blog.html`, `v2-nota-*.html`, `v2-post-*.html`) con cuadrícula filtrable y detalle estilo antfood. El contenido se portó completo desde la versión clásica una sola vez; los componentes (comparador, flujo, toc, arch) se reestilaron en `src/v2.css`.
- **Alternativas descartadas**: un router o plantillas con build (dependencias para 11 páginas estáticas); enlazar a las páginas clásicas (rompe el estilo al navegar).

## 2026-11-30 · El estilo estudio pasa a ser el sitio principal

- **Contexto**: la versión v2 (estilo antfood) ya cubría home, proyectos, blog y artículos completos; mantener dos versiones duplicaba contenido.
- **Decisión**: la v2 es el sitio. Se borra la versión clásica (queda en el historial de git) y las páginas pasan a nombres limpios: `index.html`, `proyectos.html`, `proyecto-<slug>.html`, `blog.html`, `nota-<slug>.html`, `post-<slug>.html`, con `src/styles.css` y `src/main.js`. Se quita el enlace «Versión clásica» del footer y el 404 adopta el estilo nuevo. Las reglas de `AGENTS.md` y `docs/arquitectura.md` se reescriben para este estilo.
- **Alternativas descartadas**: mantener la clásica en una ruta aparte (dos sitios que actualizar); conservar los nombres `v2-*` (URLs feas y temporales).

## 2026-12-01 · Roles buscados coherentes con la experiencia

- **Contexto**: la cinta del hero decía «Backend Engineer · Software Engineer (Python) · AI Engineer» y el footer «Software Engineer · Backend · Python/FastAPI · Agentic Software Development», que no es un cargo que se busque.
- **Decisión**: tres roles iguales en todo el sitio: Backend Engineer (Python), Software Engineer y AI Application Engineer. El backend en Python va primero porque es lo que más respaldan los proyectos (ERP, ETL, migraciones). «AI Application Engineer» describe integrar LLM, RAG y agentes en productos, sin prometer experiencia de ML en producción.
- **Alternativas descartadas**: «AI Engineer» a secas (suele pedir ML/MLOps en producción y la evidencia de IA es de hackathon); backend + Data Engineer (más entrevistas, pero pierde el ángulo de IA).

## 2026-12-02 · Intro escrita a pluma sobre vidrio oscuro

- **Contexto**: la home entraba directo al hero; se buscaba una primera impresión de estudio, al estilo de las intros de antfood.com.
- **Decisión**: un intro solo en la home, una vez por sesión y nunca con movimiento reducido. «software engineer» y «applied AI» se escriben a pluma sobre un vidrio oscuro (`backdrop-filter`) con el hero ya cargado detrás; al terminar, un círculo se abre en el vidrio desde donde terminó la pluma (o desde el toque) y entra el titular. Las letras son los contornos de la fuente Sacramento (SIL OFL) convertidos a SVG una sola vez: no se descarga ninguna fuente. Cada letra rellena se descubre con una máscara de trazo grueso que recorre su contorno. Se salta con cualquier toque o tecla; dura ~3,7 s.
- **Alternativas descartadas**: cargar una fuente cursiva y revelarla con un barrido (no se ve escrita); dibujar solo el contorno de las letras (se ve como un trazo doble); librerías de animación (lo resuelven CSS y ~30 líneas de JS).

## 2026-12-02 · Escala tipográfica con un uso fijo por escalón

- **Contexto**: con la barra, los títulos y las tarjetas de proyecto más grandes, varios textos (stack, empresa, «Trabajo», listas de Sobre mí, notas y metadatos de los artículos) quedaban en `--fs-sm` y se leían chicos y desparejos entre páginas.
- **Decisión**: cada escalón de `--fs-*` tiene un uso fijo en todo el sitio, documentado en `AGENTS.md`: `--fs-2xl` (nuevo) para títulos de sección, `--fs-lg` para entradillas y subtítulos, `--fs-md` para texto corrido y metadatos visibles, `--fs-base` como mínimo para texto secundario. `--fs-xs` y `--fs-sm` suben a 14 y 16 px. Sin `font-size` sueltos salvo los textos de gran formato y el texto de los diagramas SVG.
- **Alternativas descartadas**: subir toda la escala de golpe (rompía la barra en tablet y alargaba las tarjetas en móvil); ajustar tamaños sección por sección (vuelve a desalinearse en cada página nueva).

## 2026-12-03 · Experiencia y Proyectos en secciones separadas

- **Contexto**: el carrusel «Mejoras que se notan» mezclaba empleos (JMR, Functional Neuro Lab) con hackathons, distinguidos solo por un icono. Un recruiter no veía la trayectoria sin esperar al carrusel, y con más empleos o proyectos se volvía eterno.
- **Decisión**: dos secciones. **Experiencia**: un bloque por empleo (empresa, cargo, periodo y 1–3 impactos con cifra grande), legible en segundos y enlazado al caso. **Proyectos**: carrusel de destacados (máx. 4); el resto en la cuadrícula de `proyectos.html`, que pasa a ser solo hackathons y proyectos propios, y el menú gana «Experiencia».
- **Alternativas descartadas**: pestañas Trabajo/Proyectos en el carrusel (esconde contenido tras un clic); un solo carrusel con mejores etiquetas (no escala); experiencia también en carrusel (no se lee como trayectoria); un índice de nombres gigantes con captura al pasar el mouse (probado y descartado: repetía el carrusel).

## 2026-12-07 · Registro de ideas para los dibujos de notas

- **Contexto**: las láminas de «Notas y criterio técnico» repetían el mismo recurso (una flecha entre dos formas) y encogían el patrón hasta que había que adivinar el post.
- **Decisión**: cada lámina tiene una idea propia, con las formas grandes. Antes de generar se lee `docs/dibujos-notas.md`; al aceptarla se anota ahí la idea y las formas, para no repetirlas.
- **Alternativas descartadas**: confiar en el prompt de cada sesión (las flechas volvieron); una sola plantilla visual para todas las notas (se leen igual).

## 2026-12-12 · Tarjeta destacada con la paleta publicada

- **Contexto**: las tarjetas de Michi Teach e incloudy en la home mezclaban franjas de color plano, un negro que apagaba el logo y una foto que no se veía.
- **Decisión**: la foto va a sangre, multiplicada sobre el degradado publicado (radial de `--tint` al 55 % y lineal `135deg` con `--charcoal`). El mismo color se oscurece solo en las zonas de texto, y la foto se sigue viendo. incloudy usa esa paleta de remoto, no un negro. La pauta queda en `AGENTS.md` para el siguiente destacado.
- **Alternativas descartadas**: un fondo plano del `--tint` (se leía como franjas); tapar la foto con negro opaco (se perdía la captura y el color del logo).

## 2026-12-12 · Un solo idioma en el árbol de accesibilidad

- **Contexto**: cada frase estaba dos veces en el HTML y la inactiva solo se ocultaba con `display: none`. Un lector o un scraper que no aplica esa regla leía español e inglés mezclados.
- **Decisión**: al cargar, el idioma sale de `localStorage` o, en la primera visita, de `navigator.language` (`es` → español, cualquier otro → inglés). El JS pone `hidden` en los nodos del otro idioma y actualiza `<html lang>` y la etiqueta del botón. El CSS se queda para el primer pintado y para cuando no hay JS.
- **Alternativas descartadas**: borrar el otro idioma del HTML (el botón no podría cambiar de idioma en la misma página); una ruta `/en/` en este paso (es el arreglo de SEO, no el del toggle).

## 2026-12-14 · Colores del tema en tokens y preferencias del sistema

- **Contexto**: una auditoría del tema encontró unos 30 colores escritos a mano en `styles.css` (velos, superficies, el papel de las láminas), texto secundario a 3,8:1 sobre el color de Michi Teach y ninguna respuesta a `prefers-reduced-transparency`, `prefers-contrast` ni `forced-colors`.
- **Decisión**: tokens nuevos (`--surface*`, `--scrim*`, `--solid`, `--paper`, `--fg-soft`, `--dot`, `--node`), `--accent-text` y `--focus` aparte del rojo de formas, `--on-tint-muted` (85 % de blanco) para el texto sobre el color de un proyecto, selección en rojo, scrollbar oscura y media queries para transparencia reducida (barra opaca), más contraste y colores forzados. El aspecto no cambia salvo en contraste.
- **Alternativas descartadas**: un modo claro (contradice «solo modo oscuro»); cambiar `--accent` a `#ff3b30` en todo (el punto rojo puro es la firma del sitio).


## 2026-12-20 · Pulido de UI e interactividad sin tocar contenido

- **Contexto**: auditoría de punta a punta de UI/UX. Quedaban colores sueltos (`#000`, `#fff`, `#ffffff29`…), el cristal de la barra perdía contraste sobre fotos claras, el scrollspy nunca marcaba «Contacto», la galería de Sobre mí no respondía a teclado ni a gestos, los filtros no anunciaban su estado y los artículos no tenían orientación de lectura.
- **Decisión**: solo capa visual y de interacción, mismo contenido y mismo orden. Barra superior con vidrio translúcido estilo iOS (`--glass`, `--glass-shine`), solo icono de mundo para idioma (inglés predeterminado), 2 nombres en móvil y menú móvil escalonado; sin destello blanco al pulsar botones y sin puntos rojos en barra/cinta del hero; restaurado el intro escrito a mano (Sacramento SVG). Tokens `--track` y `--scrollbar` y colores sueltos pasados a variables. Microinteracciones con el `--tint` de cada proyecto (bordes de tarjeta, viñetas y chips de Experiencia, comparador y flujo interactivo, «Siguiente»). En artículos: barra de progreso de lectura (CSS `animation-timeline`, con respaldo JS), índice que marca la sección actual y botón «Copiar» en bloques de código (no en diagramas ASCII). Accesibilidad: tablist con flechas/Home/End y roving tabindex, `aria-pressed` en filtros, carruseles pausados con foco, cápsula del cursor fuera del puntero.
- **Alternativas descartadas**: modo claro o selector de temas (contradice «solo modo oscuro»); librerías de animación o resaltado de sintaxis (dependencias para lo que resuelven CSS y ~100 líneas de JS).

## 2026-12-30 · «Escríbeme» en la barra y correo prellenado

- **Contexto**: el contacto estaba solo en el pie y «Contacto» era un enlace más del menú. Al comparar con otros portafolios, el visitante tenía que buscar cómo escribir y pensar el mensaje desde cero.
- **Decisión**: «Contacto» pasa a ser «Escríbeme», botón blanco al final del menú en todas las páginas. Lleva al pie y no abre el correo directo, porque quien usa Gmail en el navegador puede no tener cliente configurado; ahí están el correo y «Copiar». El `mailto:` lleva asunto y saludo, uno por idioma; al pulsarlo también copia la dirección, y el botón «Gmail» abre la redacción en el navegador con el mismo texto, porque sin app de correo el `mailto:` no hace nada visible. La barra pasa al tamaño compacto desde 1240 px y, entre 701 y 860 px, oculta «Kuriaki» y «Stack» porque se desbordaba.
- **Alternativas descartadas**: formulario (pasos de más para un recruiter); botón flotante y persona en píxeles sobre el Misti con WhatsApp (probados o evaluados: ruido).

## 2026-12-30 · Contacto con Arequipa hecha de caracteres

- **Contexto**: el contacto era una línea de texto dentro del pie. Se probaron unas treinta muestras (persona en píxeles, formularios, dibujo en líneas, atardecer, vitral, dron con linterna, postal, cartel rojo, caleidoscopio).
- **Decisión**: sección propia `.city`, separada del pie, con el Misti y la Plaza de Armas dibujados con símbolos de código en un canvas. Cada símbolo sale de la dirección de la línea en el dibujo, así la ciudad se reconoce. Una luz roja sigue al puntero y un clic lanza una onda. `#contact` apunta aquí. El módulo y el dibujo (144 KB) se descargan al acercarse; en reposo se copia una capa fija y solo se redibuja lo que toca la luz.
- **Alternativas descartadas**: la ciudad como fondo del pie (estorbaba al leer los enlaces y se probó montada); tarjetas redondeadas (se veían encerradas); una librería de ASCII (dependencia para unas 250 líneas propias).
- **Composición**: tras verla montada a todo el ancho se eligió, entre cinco, la de desenfoque progresivo con la ciudad a la derecha. La ciudad crece con la pantalla porque en 2560 px se veía pequeña; el texto y el pie tienen el tope de las demás secciones (con todo a escala, llegaban a 31 px y desentonaban). La copia borrosa se calcula una vez en canvas: con `filter` en CSS, 1440p bajaba a unos 48 cuadros por segundo en una gráfica integrada.
- **Titular**: pregunta chica y «Hablemos.» enorme. Destaca por contraste; agrandar todo el bloque desentonaba en 1440p.
- **Mensaje**: el saludo se lee en pantalla y WhatsApp o Gmail se abren con ese texto; la persona sigue allí. Se probó montada una caja para escribir en la página y se descartó: la burbuja pesaba más que el titular. El saludo nombra la página («vi tu trabajo en NEX.IA…») y no supone el propósito: los temas «un rol / un sistema / una consulta» se probaron montados y sonaban genéricos.
- **Pie**: de cuatro columnas a tres. Se quitaron los enlaces de navegación (repetían la barra fija) y X.
- **WhatsApp**: enlace por nombre de usuario (`wa.me/<usuario>?text=…`), así el número no queda público.
- **Origen del dibujo**: ilustración propia; el encuadre parte de una foto de «Pablito_Aqp».

## 2026-12-30 · Marca propia como icono del sitio

- **Contexto**: el icono era un punto rojo dentro de un círculo negro y en la pestaña parecía un disco.
- **Decisión**: una C que abraza a la n, con el punto rojo de «Let's improve.» en la abertura. Lleva nombre y apellido y se lee a 16 px. Vive en `public/favicon.svg`, con `.ico` y un PNG para la pantalla de inicio del móvil.
- **Alternativas descartadas**: el Misti (con el punto encima parecía el icono de una persona), el símbolo de terminal (lo usan muchos desarrolladores) y un cuadrado con c, n, u y el punto (denso a 16 px).

## 2027-01-01 · Pie con marcador de puntos

- **Contexto**: «Let's talk.» y «Let's improve.» se leían como la misma frase dos veces, y el pie pesaba más que el contacto.
- **Decisión**: el pie deja de cerrar con una frase. Un marcador de puntos da la hora de Arequipa y cuántas horas la separan del visitante; al señalar un rol escribe un resultado ya publicado (5 s → 0,1 s, 1.143 tests, 1.º en Perú) y enlaza a su caso. El punto rojo del cierre anterior sigue ahí: son los dos puntos del reloj, y uno crece hasta cubrir el pie. El CV va primero en los enlaces porque es lo que más busca un recruiter.
- **Alternativas descartadas**: otra frase de cierre o la firma en grande (repetían el problema); un pie de una línea (sobrio, pero no decía nada); un juego con los puntos (competía con «Hablemos.»); el sol sobre el Misti (salía dos veces seguidas); un reloj a todo lo alto (ocupaba más que los roles y nadie sabía de quién era la hora).
- **Coste**: las cifras se actualizan a mano en las 11 páginas. En táctil, CV, LinkedIn y GitHub esperan 0,75 s antes de abrirse para que se vea el rojo; si el navegador bloquea la pestaña nueva, se abren en la misma.

## 2027-01-02 · Recomendaciones con comilla de puntos

- **Contexto**: el sitio mostraba el trabajo y sus cifras, pero nadie más hablaba de él.
- **Decisión**: una sección entre Proyectos y Sobre mí con la recomendación de LinkedIn completa. Lo que importa va en blanco y el resto en gris, para leerla en segundos sin recortar a nadie. Una línea y una comilla de puntos, la misma trama del pie, en lugar de una caja. Va en filas a todo el ancho, así se ve completa con una sola y admite más.
- **Alternativas descartadas**: tarjetas en columnas (con una sola dejaban un hueco y el texto perdía peso); letras gigantes que muestran una a la vez (escondían las demás); un pull request aprobado (solo lo entiende quien programa); tarjetas sobre un paisaje o un fondo de color (competían con Proyectos); vidrio y tramas de puntos densas (ensuciaban el texto).
- **Coste**: el texto se copia a mano; si su autor lo cambia en LinkedIn, hay que actualizarlo aquí.

## 2027-01-02 · Cloudflare como sitio principal

- **Contexto**: el mismo portafolio estaba publicado en GitHub Pages y en Cloudflare Workers, y los buscadores veían dos copias.
- **Decisión**: Cloudflare es el principal y todas las direcciones apuntan a él. GitHub Pages solo redirige, página por página.
- **Alternativas descartadas**: apagar GitHub Pages (los CV en PDF ya enviados enlazan allí y darían 404); mantener las dos copias (duplicado en buscadores y dos rutas base que cuidar).
- **Coste**: GitHub Pages no permite redirecciones 301; se hace con JavaScript y, sin él, con `meta refresh`.
