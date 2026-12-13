const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const whenVisible = (el, onChange, threshold = 0) =>
  new IntersectionObserver(([entry]) => onChange(entry.isIntersecting && entry.intersectionRatio >= threshold), { threshold }).observe(el)

// Idioma: el texto inactivo lleva `hidden`, así un lector o un scraper no lo lee.
const applyLanguage = (lang) => {
  document.documentElement.lang = lang
  try { localStorage.setItem('portfolio-language', lang) } catch { /* modo privado: vale el lang de esta carga */ }
  for (const el of document.querySelectorAll('[lang="es"], [lang="en"]')) {
    if (el === document.documentElement) continue
    el.hidden = el.lang !== lang
  }
  const toggle = document.getElementById('lang-toggle')
  if (toggle) toggle.setAttribute('aria-label', lang === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés')
  const swap = document.querySelector('.foot__swap')
  const word = swap?.querySelector(`[lang="${lang}"]`)?.textContent
  if (swap && word) swap.setAttribute('aria-label', lang === 'en' ? `${word}, change word` : `${word}, cambiar palabra`)
}
applyLanguage(document.documentElement.lang === 'en' ? 'en' : 'es')

const heroFilm = document.querySelector('.hero__log')
if (heroFilm instanceof HTMLVideoElement) {
  const play = () => { heroFilm.play().catch(() => {}) }
  if (reducedMotion) heroFilm.pause()
  else whenVisible(document.querySelector('.hero'), (visible) => { if (visible) play(); else heroFilm.pause() })
}
document.getElementById('lang-toggle').addEventListener('click', () => {
  applyLanguage(document.documentElement.lang === 'en' ? 'es' : 'en')
})

// Menú móvil: se abre a pantalla completa y se cierra al elegir una opción o con Escape.
const bar = document.querySelector('.bar')
const menuButton = document.getElementById('menu-toggle')
const setMenu = (open) => {
  bar.classList.toggle('is-open', open)
  menuButton.setAttribute('aria-expanded', String(open))
}
menuButton.addEventListener('click', () => setMenu(!bar.classList.contains('is-open')))
bar.querySelectorAll('.bar__nav a').forEach((link) => link.addEventListener('click', () => setMenu(false)))
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false) })

// Proyectos: mazo manual. Momentos: cuando la barra del slide activo se llena, pasa al siguiente.
for (const slider of document.querySelectorAll('.slider[data-duration], .slider.deck')) {
  const slides = [...slider.querySelectorAll('.slide')]
  const pages = [...slider.querySelectorAll('.page')]
  const manual = slider.classList.contains('deck')
  let current = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')))

  const paintPages = () => {
    pages.forEach((page, i) => {
      page.classList.toggle('is-active', i === current)
      page.classList.toggle('is-done', !manual && i < current)
      page.setAttribute('aria-selected', String(i === current))
    })
  }

  if (manual) {
    const nextBtn = slider.querySelector('.deck__next')
    const label = () => {
      if (!nextBtn) return
      const en = document.documentElement.lang === 'en'
      const name = pages[(current + 1) % pages.length]?.getAttribute('aria-label') ?? ''
      nextBtn.hidden = slides.length < 2
      nextBtn.setAttribute('aria-label', en ? `Next project, ${name}` : `Siguiente proyecto, ${name}`)
    }
    const paintSlides = () => {
      const next = (current + 1) % slides.length
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === current)
        slide.classList.toggle('is-next', slides.length > 1 && i === next)
        slide.classList.remove('is-under')
        slide.toggleAttribute('inert', i !== current)
      })
    }
    let busy = false
    let peek = null
    const go = (index) => {
      const target = (index + slides.length) % slides.length
      if (target === current || busy || slides.length < 2) return
      const outgoing = slides[current]
      const incoming = slides[target]
      busy = true
      peek?.remove()
      // La copia se pinta un frame antes: si nace en el mismo frame, Chrome deja la transición en currentTime 0.
      if ((target + 1) % slides.length === current) {
        peek = outgoing.cloneNode(true)
        peek.removeAttribute('id')
        peek.className = 'slide is-next'
        peek.setAttribute('inert', '')
        peek.setAttribute('aria-hidden', 'true')
        outgoing.after(peek)
      }
      requestAnimationFrame(() => {
        outgoing.classList.remove('is-active', 'is-next')
        outgoing.classList.add('is-under')
        outgoing.setAttribute('inert', '')
        incoming.classList.remove('is-next')
        incoming.classList.add('is-active')
        incoming.removeAttribute('inert')
        current = target
        paintPages()
        label()
        let settled = false
        const done = () => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          incoming.removeEventListener('transitionend', onEnd)
          // Ya tapada: salta al borde sin transición y la copia sale en el mismo frame.
          outgoing.classList.add('is-next', 'is-parking')
          outgoing.classList.remove('is-under')
          peek?.remove()
          peek = null
          void outgoing.offsetWidth
          outgoing.classList.remove('is-parking')
          busy = false
          paintSlides()
          label()
        }
        const onEnd = (event) => {
          if (event.target !== incoming || event.propertyName !== 'transform') return
          done()
        }
        incoming.addEventListener('transitionend', onEnd)
        const timer = setTimeout(done, reducedMotion ? 50 : 900)
      })
    }
    paintSlides()
    label()
    pages.forEach((page, i) => page.addEventListener('click', () => go(i)))
    nextBtn?.addEventListener('click', () => go(current + 1))
    document.getElementById('lang-toggle').addEventListener('click', label)
  } else {
    const show = (index) => {
      current = (index + slides.length) % slides.length
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current))
      paintPages()
    }

    slider.style.setProperty('--duration', `${slider.dataset.duration}ms`)
    let userPaused = false
    pages.forEach((page, i) => {
      page.addEventListener('click', () => show(i))
      if (!reducedMotion) page.addEventListener('animationend', () => { if (!userPaused) show(current + 1) })
    })

    // Sigue corriendo con el mouse encima; solo avanza mientras se ve
    // (las fotos de Sobre mí, cuando al menos el 40 % de la foto está en pantalla).
    const threshold = slider.classList.contains('gallery') ? 0.4 : 0
    let visible = false
    const sync = () => slider.classList.toggle('is-paused', reducedMotion || !visible || userPaused)
    whenVisible(slider, (isVisible) => { visible = isVisible; sync() }, threshold)

    // Botón mínimo de pausa (WCAG 2.2.2): detiene el avance automático hasta volver a pulsarlo.
    if (!reducedMotion) {
      const toggle = document.createElement('button')
      toggle.type = 'button'
      toggle.className = 'slider__toggle'
      const label = () => {
        const en = document.documentElement.lang === 'en'
        toggle.setAttribute('aria-label', userPaused ? (en ? 'Play' : 'Reanudar') : (en ? 'Pause' : 'Pausar'))
        toggle.setAttribute('aria-pressed', String(userPaused))
      }
      // El foco del botón, recortado por la tarjeta, hacía que el navegador bajara la página solo.
      toggle.addEventListener('pointerdown', (event) => event.preventDefault())
      toggle.addEventListener('click', () => { userPaused = !userPaused; sync(); label() })
      document.getElementById('lang-toggle').addEventListener('click', label)
      label()
      slider.querySelector('.slider__pages').after(toggle)
    }
  }

  // Píldora "Ver proyecto" que sigue al cursor (solo en el carrusel de proyectos).
  const stage = slider.querySelector('.slider__stage')
  const cursorPill = stage.querySelector('.cursor-pill')
  if (cursorPill) {
    stage.addEventListener('pointermove', (event) => {
      const rect = stage.getBoundingClientRect()
      cursorPill.style.setProperty('--x', `${event.clientX - rect.left}px`)
      cursorPill.style.setProperty('--y', `${event.clientY - rect.top}px`)
    })
  }
}

// Stack: duplica cada fila para que el carrusel gire sin cortes; la copia no es enfocable.
if (!reducedMotion) {
  for (const row of document.querySelectorAll('[data-marquee]')) {
    const track = row.querySelector('.logos__track')
    for (const item of [...track.children]) {
      const copy = item.cloneNode(true)
      // Sin `inert`: un elemento inert ignora el mouse y la copia no animaría al pasar por encima.
      // Basta con ocultarla a lectores de pantalla y sacar su enlace del orden de tabulación.
      copy.setAttribute('aria-hidden', 'true')
      copy.querySelectorAll('a').forEach((link) => { link.tabIndex = -1 })
      track.append(copy)
    }
    row.classList.add('is-running')
  }
}


// Copiar correo.
for (const button of document.querySelectorAll('[data-copy]')) {
  let timer = 0
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy)
      button.classList.add('is-copied')
      clearTimeout(timer)
      timer = setTimeout(() => button.classList.remove('is-copied'), 1800)
    } catch {
      window.location.href = `mailto:${button.dataset.copy}`
    }
  })
}

// Bloques que aparecen al entrar en pantalla.
const revealer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    entry.target.classList.add('is-in')
    revealer.unobserve(entry.target)
  }
}, { rootMargin: '0px 0px -10% 0px' })
document.querySelectorAll('[data-reveal]').forEach((el) => revealer.observe(el))

// Blog y proyectos: cada filtro muestra solo las tarjetas que llevan esa etiqueta en data-tags.
const filters = document.querySelectorAll('[data-filter]')
for (const button of filters) {
  button.addEventListener('click', () => {
    const tag = button.dataset.filter
    filters.forEach((other) => other.classList.toggle('is-active', other === button))
    document.querySelectorAll('[data-tags]').forEach((item) => {
      item.hidden = tag !== 'all' && !item.dataset.tags.split(' ').includes(tag)
    })
  })
}

// Footer: «Vamos a ___» / «Let's ___». La palabra visible va en el nombre accesible.
const swap = document.querySelector('.foot__swap')
if (swap) {
  const list = (code) => (code === 'en' ? swap.dataset.wordsEn : swap.dataset.wordsEs).split(',')
  const active = () => (document.documentElement.lang === 'en' ? 'en' : 'es')
  const slot = (code = active()) => swap.querySelector(`[lang="${code}"]`)
  const label = () => {
    const word = slot()?.textContent ?? ''
    swap.setAttribute('aria-label', active() === 'en' ? `${word}, change word` : `${word}, cambiar palabra`)
  }
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  let index = Math.max(0, list(active()).indexOf(slot()?.textContent ?? ''))
  let typing = false
  label()
  swap.addEventListener('click', async () => {
    if (typing) return
    const code = active()
    const words = list(code)
    index = (index + 1) % words.length
    const other = code === 'en' ? 'es' : 'en'
    const otherSlot = slot(other)
    if (otherSlot) otherSlot.textContent = list(other)[index]
    const target = slot(code)
    if (reducedMotion) {
      target.textContent = words[index]
      label()
      return
    }
    typing = true
    swap.classList.add('is-typing')
    while (target.textContent) {
      target.textContent = target.textContent.slice(0, -1)
      await wait(50)
    }
    await wait(180)
    for (const char of words[index]) {
      target.textContent += char
      await wait(80 + Math.random() * 60)
    }
    await wait(400)
    swap.classList.remove('is-typing')
    typing = false
    label()
  })
}

// Intro: «software engineer» y «applied AI» se escriben a la vez; al terminar (o al tocar o pulsar una tecla)
// se abre un círculo en el vidrio que deja ver la página y entra el titular.
const intro = document.getElementById('intro')
if (intro && document.documentElement.classList.contains('intro-on')) {
  // El círculo nace donde termina la pluma: el centro de la última letra escrita.
  const penEnd = () => {
    const box = intro.querySelector('.intro__word--sub .intro__ink:last-of-type')?.getBoundingClientRect()
    return box?.width ? [box.left + box.width / 2, box.top + box.height / 2] : [innerWidth / 2, innerHeight / 2]
  }
  const release = (event) => {
    clearTimeout(timer)
    removeEventListener('pointerdown', release)
    removeEventListener('keydown', release)
    document.documentElement.classList.remove('intro-hold')
    intro.classList.add('is-out')
    const [x, y] = event?.type === 'pointerdown' ? [event.clientX, event.clientY] : penEnd()
    // Radio final: hasta la esquina más lejana. Empieza lento y acelera hacia los bordes.
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const start = performance.now()
    const frame = (now) => {
      const progress = Math.min((now - start) / 800, 1)
      const radius = end * progress ** 2.2
      const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${radius}px, #000 ${radius + 1}px)`
      intro.style.webkitMaskImage = mask
      intro.style.maskImage = mask
      if (progress < 1) requestAnimationFrame(frame)
      else intro.remove()
    }
    requestAnimationFrame(frame)
  }
  // Se abre cuando la pluma termina de verdad (no a un tiempo fijo desde que carga el JS) y deja la palabra a la vista un momento.
  // Duración de la escritura según los tiempos de cada trazo (--t + --d).
  const writing = Math.max(...[...intro.querySelectorAll('mask path')].map((path) =>
    parseFloat(path.style.getPropertyValue('--t')) + parseFloat(path.style.getPropertyValue('--d')))) * 1000
  const hold = 500
  // Se abre cuando la pluma termina, contando desde que empezó a escribir de verdad (no desde que carga este JS).
  const first = intro.getAnimations({ subtree: true }).find((animation) => animation.animationName === 'intro-pen')
  const elapsed = first?.startTime != null ? document.timeline.currentTime - first.startTime : 0
  const timer = setTimeout(release, Math.max(writing - elapsed, 0) + hold)
  // Solo se salta con un toque o una tecla: deslizar sin querer al abrir la página en el móvil lo cortaba.
  addEventListener('pointerdown', release, { passive: true })
  addEventListener('keydown', release)
}
