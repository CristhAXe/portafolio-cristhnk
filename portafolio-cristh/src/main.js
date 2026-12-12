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
}
applyLanguage(document.documentElement.lang === 'en' ? 'en' : 'es')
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

// Hero: un `git log --graph` de la vida real; cada commit es una idea de cómo trabajo.
const log = document.getElementById('commit-log')
if (log) {
  const commits = [
    ['init', 'empecé en una cocina', 'started in a kitchen'],
    ['feat', 'calma bajo presión', 'calm under pressure'],
    ['fix', 'no te preocupes, ocúpate', "don't worry, take action"],
    ['refactor', 'dejar cada puesto mejor de como lo encontré', 'leave every station better than I found it'],
    ['perf', '1 % mejor cada día', '1% better every day'],
    ['revert', 'el miedo a empezar', 'the fear of starting'],
    ['test', 'equivocarme rápido, aprender más rápido', 'fail fast, learn faster'],
    ['docs', 'preguntar antes de asumir', 'ask before assuming'],
    ['feat', 'escuchar primero, construir después', 'listen first, build later'],
    ['fix', 'lo que puedo hacer hoy, lo hago hoy', 'what I can do today, I do today'],
    ['chore', 'descansar también es parte del trabajo', 'rest is part of the work too'],
    ['feat', 'hacer software con propósito', 'build software with purpose'],
  ]
  const merges = [
    ['vamos, tú puedes', "come on, you've got this"],
    ['paso a paso también se llega', 'step by step still gets you there'],
    ['constancia > talento', 'consistency > talent'],
  ]
  // Patrón que se repite: dos commits en main, una rama de dos commits y su merge.
  const pattern = ['main', 'main', 'branch', 'branch', 'merge']
  const graphLines = []
  let step = 0
  let commitIndex = 0
  let mergeIndex = 0

  const hash = () => Math.random().toString(16).slice(2, 9).padEnd(7, '0')
  const nextCommit = () => commits[commitIndex++ % commits.length]

  const addCommit = () => {
    const kind = pattern[step++ % pattern.length]
    const added = []
    if (kind === 'main') added.push({ graph: '*   ', commit: nextCommit() })
    if (kind === 'branch') {
      if (graphLines[0]?.graph !== '| * ') added.push({ graph: '|/  ' })
      added.push({ graph: '| * ', commit: nextCommit() })
    }
    if (kind === 'merge') {
      const [es, en] = merges[mergeIndex++ % merges.length]
      added.push({ graph: '|\\  ' }, { graph: '*   ', commit: ['merge', es, en] })
    }
    for (const line of added) {
      if (line.commit) line.hash = hash()
      graphLines.unshift(line)
    }
    graphLines.length = Math.min(graphLines.length, 40)
    return added.length
  }

  const lineHTML = (line) => {
    const lang = document.documentElement.lang === 'en' ? 2 : 1
    const graph = line.graph.replace('*', '<i>*</i>')
    const text = line.commit ? `<u>${line.hash}</u> <b>${line.commit[0]}:</b> ${line.commit[lang]}` : ''
    return `<span>${graph}${text}</span>`
  }
  const renderLog = () => { log.innerHTML = graphLines.map(lineHTML).join('') }
  // Cada commit nuevo solo inserta sus líneas arriba: redibujar todo el historial parpadeaba en Safari.
  const pushCommit = () => {
    const count = addCommit()
    log.querySelector('.is-new')?.classList.remove('is-new')
    log.insertAdjacentHTML('afterbegin', graphLines.slice(0, count).map(lineHTML).join(''))
    log.firstElementChild.classList.add('is-new')
    while (log.children.length > graphLines.length) log.lastElementChild.remove()
  }

  for (let i = 0; i < 24; i += 1) addCommit()
  renderLog()
  document.getElementById('lang-toggle').addEventListener('click', renderLog)
  if (!reducedMotion) {
    let timer = 0
    whenVisible(log, (visible) => {
      clearInterval(timer)
      if (visible) timer = setInterval(pushCommit, 1600)
    })
  }
}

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
    pages.forEach((page, i) => {
      page.addEventListener('click', () => show(i))
      if (!reducedMotion) page.addEventListener('animationend', () => show(current + 1))
    })

    // Sigue corriendo con el mouse encima; solo avanza mientras se ve
    // (las fotos de Sobre mí, cuando al menos el 40 % de la foto está en pantalla).
    const threshold = slider.classList.contains('gallery') ? 0.4 : 0
    let visible = false
    let userPaused = false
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

// Footer: "Let's ___." — al hacer clic, la palabra se borra y se escribe la siguiente.
const swap = document.querySelector('.foot__swap')
if (swap) {
  const words = swap.dataset.words.split(',')
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  let index = 0
  let typing = false
  swap.addEventListener('click', async () => {
    if (typing) return
    index = (index + 1) % words.length
    if (reducedMotion) {
      swap.textContent = words[index]
      return
    }
    typing = true
    swap.classList.add('is-typing')
    while (swap.textContent) {
      swap.textContent = swap.textContent.slice(0, -1)
      await wait(50)
    }
    await wait(180)
    for (const char of words[index]) {
      swap.textContent += char
      await wait(80 + Math.random() * 60)
    }
    await wait(400)
    swap.classList.remove('is-typing')
    typing = false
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
