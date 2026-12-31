const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const whenVisible = (el, onChange, threshold = 0) =>
  new IntersectionObserver(([entry]) => onChange(entry.isIntersecting && entry.intersectionRatio >= threshold), { threshold }).observe(el)

// Idioma: el texto inactivo lleva `hidden`, así un lector o un scraper no lo lee.
const applyLanguage = (lang, persist = false) => {
  document.documentElement.lang = lang
  if (persist) {
    try { localStorage.setItem('portfolio-language', lang) } catch { /* modo privado: vale el lang de esta carga */ }
  }
  for (const el of document.querySelectorAll('[lang="es"], [lang="en"]')) {
    if (el === document.documentElement) continue
    el.hidden = el.lang !== lang
  }
  const toggle = document.getElementById('lang-toggle')
  if (toggle) toggle.setAttribute('aria-label', lang === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés')
  const swap = document.querySelector('.foot__swap')
  const word = swap?.textContent
  if (swap && word && !swap.querySelector('[lang]')) swap.setAttribute('aria-label', lang === 'en' ? `${word}, change word` : `${word}, cambiar palabra`)
}
applyLanguage(document.documentElement.lang === 'es' ? 'es' : 'en')

const heroFilm = document.querySelector('.hero__log')
if (heroFilm instanceof HTMLVideoElement) {
  const play = () => { heroFilm.play().catch(() => {}) }
  if (reducedMotion) heroFilm.pause()
  else whenVisible(document.querySelector('.hero'), (visible) => { if (visible) play(); else heroFilm.pause() })
}
document.getElementById('lang-toggle').addEventListener('click', () => {
  applyLanguage(document.documentElement.lang === 'en' ? 'es' : 'en', true)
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
bar.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !bar.contains(event.relatedTarget)) setMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !bar.classList.contains('is-open')) return
  setMenu(false)
  menuButton.focus()
})

// Scrollspy en la home: resalta la sección visible en la barra superior (incluyendo Contacto al llegar al pie).
const navLinks = [...bar.querySelectorAll('.bar__nav a[href^="#"]')]
if (navLinks.length) {
  const sections = navLinks
    .map((link) => [link, document.getElementById(link.getAttribute('href').slice(1))])
    .filter(([, section]) => section)
  if (sections.length) {
    const visible = new Set()
    const syncNav = () => {
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 48
      let active = atBottom ? sections[sections.length - 1][0] : null
      if (!active) {
        let bestDist = Infinity
        const readingLine = innerHeight * 0.3
        for (const [link, section] of sections) {
          if (!visible.has(section)) continue
          const dist = Math.abs(section.getBoundingClientRect().top - readingLine)
          if (dist < bestDist) { bestDist = dist; active = link }
        }
      }
      for (const [link] of sections) {
        if (link === active) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
      }
    }
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      syncNav()
    }, { rootMargin: '-20% 0px -45% 0px' })
    for (const [, section] of sections) spy.observe(section)
    addEventListener('scroll', syncNav, { passive: true })
  }
}

// Cuenta meses calendario, sin duplicar el mes de transición entre dos empleos.
const jobs = document.querySelector('.jobs')
if (jobs) {
  const current = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit' }).format()
  const monthIndex = (value) => {
    const [year, month] = value.split('-').map(Number)
    return year * 12 + month
  }
  const now = monthIndex(current)
  const months = new Set()
  for (const period of jobs.querySelectorAll('.job__when')) {
    const [start, end] = period.querySelectorAll('time')
    const last = end ? Math.min(monthIndex(end.dateTime), now) : now
    for (let month = monthIndex(start.dateTime); month <= last; month++) months.add(month)
  }
  for (const output of jobs.querySelectorAll('[data-tenure]')) {
    const lang = output.parentElement.lang
    const format = (count, unit) => new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long' }).format(count)
    const parts = []
    if (months.size >= 12) parts.push(format(Math.floor(months.size / 12), 'year'))
    if (months.size % 12) parts.push(format(months.size % 12, 'month'))
    if (parts.length) output.textContent = new Intl.ListFormat(lang).format(parts)
  }
}

// Experiencia y proyectos: mazos manuales. Momentos: avance automático.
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
      if (page.getAttribute('role') === 'tab') page.tabIndex = i === current ? 0 : -1
    })
  }

  if (manual) {
    const projectDeck = slider.closest('.work')
    const nextBtn = slider.querySelector('.deck__next')
    const label = () => {
      if (!nextBtn) return
      const en = document.documentElement.lang === 'en'
      const name = pages[(current + 1) % pages.length]?.getAttribute('aria-label') ?? ''
      nextBtn.hidden = slides.length < 2
      const next = jobs?.contains(slider) ? (en ? 'Next job' : 'Siguiente empleo') : (en ? 'Next project' : 'Siguiente proyecto')
      nextBtn.setAttribute('aria-label', `${next}, ${name}`)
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
      if (projectDeck) slider.classList.add('is-sliding')
      peek?.remove()
      // La copia se pinta un frame antes: si nace en el mismo frame, Chrome deja la transición en currentTime 0.
      if ((target + 1) % slides.length === current) {
        peek = outgoing.cloneNode(true)
        peek.removeAttribute('id')
        peek.className = 'slide is-next'
        // shortcut: peek sin imágenes en Proyectos, basta el tint y el overlay para el wipe inverso
        if (projectDeck) {
          peek.classList.add('slide--peek')
          peek.querySelectorAll('img').forEach((img) => img.remove())
        }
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
          if (projectDeck) slider.classList.remove('is-sliding')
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
    slider.addEventListener('keydown', (event) => {
      if (busy || !pages.includes(event.target) || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      const target = (current + (event.key === 'ArrowRight' ? 1 : -1) + pages.length) % pages.length
      pages[target].focus({ preventScroll: true })
      go(target)
    })

    let start
    let swiped = false
    slider.addEventListener('dragstart', (event) => event.preventDefault())
    slider.addEventListener('pointerdown', (event) => {
      swiped = false
      if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return
      if (event.pointerType === 'mouse' && event.target.closest('.job__main')) return
      start = event
      event.target.setPointerCapture(event.pointerId)
    })
    slider.addEventListener('pointercancel', () => { start = null })
    slider.addEventListener('pointerup', (event) => {
      if (event.pointerId !== start?.pointerId) return
      const dx = event.clientX - start.clientX
      const dy = event.clientY - start.clientY
      start = null
      if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return
      swiped = true
      go(current + (dx < 0 ? 1 : -1))
    })
    // Un gesto sobre la foto de un proyecto no debe abrir su enlace.
    slider.addEventListener('click', (event) => {
      if (swiped && event.detail) event.preventDefault()
    }, true)
    document.getElementById('lang-toggle').addEventListener('click', label)
  } else {
    const show = (index) => {
      current = (index + slides.length) % slides.length
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current))
      paintPages()
    }

    paintPages()
    slider.style.setProperty('--duration', `${slider.dataset.duration}ms`)
    let userPaused = false
    pages.forEach((page, i) => {
      page.addEventListener('click', () => show(i))
      if (!reducedMotion) page.addEventListener('animationend', () => { if (!userPaused) show(current + 1) })
    })

    // Teclado WAI-ARIA en tablist y gesto táctil en la galería de Sobre mí.
    slider.addEventListener('keydown', (event) => {
      if (!pages.includes(event.target)) return
      const moves = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: pages.length - 1 }
      if (!(event.key in moves)) return
      event.preventDefault()
      show(moves[event.key])
      pages[current].focus({ preventScroll: true })
    })

    let touchStart = null
    slider.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return
      touchStart = event
    })
    slider.addEventListener('pointercancel', () => { touchStart = null })
    slider.addEventListener('pointerup', (event) => {
      if (event.pointerId !== touchStart?.pointerId) return
      const dx = event.clientX - touchStart.clientX
      const dy = event.clientY - touchStart.clientY
      touchStart = null
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return
      show(current + (dx < 0 ? 1 : -1))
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
    if (!track) continue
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

// Proyectos: carrusel infinito manual solo cuando hace falta (>2 en PC o en móvil).
const workCarousel = document.querySelector('[data-work-carousel]')
if (workCarousel) {
  const track = workCarousel.querySelector('.work__track')
  const nextBtn = workCarousel.querySelector('.work__next')
  const statusEl = workCarousel.querySelector('.work__status')
  const originals = [...track.children]
  const clones = originals.map((item) => {
    const copy = item.cloneNode(true)
    copy.removeAttribute('id')
    copy.setAttribute('aria-hidden', 'true')
    copy.querySelectorAll('a').forEach((link) => { link.tabIndex = -1 })
    track.append(copy)
    return copy
  })

  const labelNext = () => {
    if (!nextBtn) return
    nextBtn.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Next project' : 'Siguiente proyecto')
  }
  labelNext()
  document.getElementById('lang-toggle')?.addEventListener('click', labelNext)

  let isStatic = false
  let loopWidth = 0
  let stepWidth = 0
  let offset = 0
  let animFrame = 0
  let pointerId = null
  let dragging = false
  let dragged = false
  let startX = 0
  let startY = 0
  let startOffset = 0

  const syncStatus = () => {
    if (!statusEl) return
    statusEl.hidden = isStatic || originals.length < 2
    if (statusEl.hidden || !stepWidth) return
    const idx = ((Math.round(offset / stepWidth) % originals.length) + originals.length) % originals.length
    statusEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(originals.length).padStart(2, '0')}`
  }

  const measure = () => {
    isStatic = originals.length <= 2 && window.innerWidth > 700
    workCarousel.classList.toggle('is-static', isStatic)
    clones.forEach((copy) => { copy.hidden = isStatic })
    if (isStatic) {
      loopWidth = 0
      stepWidth = 0
      offset = 0
      track.style.transform = ''
      syncStatus()
      return
    }
    const first = track.children[0]
    const second = track.children[1]
    const firstClone = clones[0]
    if (!first || !firstClone) return
    loopWidth = firstClone.offsetLeft - first.offsetLeft
    stepWidth = second ? second.offsetLeft - first.offsetLeft : loopWidth
    syncStatus()
  }
  const wrap = (value) => (loopWidth > 0 ? ((value % loopWidth) + loopWidth) % loopWidth : 0)
  const render = () => {
    track.style.transform = `translate3d(${-offset}px, 0, 0)`
    syncStatus()
  }

  const stopAnim = () => {
    if (animFrame) cancelAnimationFrame(animFrame)
    animFrame = 0
  }

  const animateBy = (delta) => {
    if (isStatic || !loopWidth || !delta) return
    stopAnim()
    if (reducedMotion) {
      offset = wrap(offset + delta)
      render()
      return
    }
    const from = offset
    const duration = 480
    const start = performance.now()
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) ** 3
      offset = wrap(from + delta * eased)
      render()
      if (t < 1) animFrame = requestAnimationFrame(step)
      else animFrame = 0
    }
    animFrame = requestAnimationFrame(step)
  }

  measure()
  new ResizeObserver(() => {
    const index = stepWidth > 0 ? Math.round(offset / stepWidth) : 0
    measure()
    if (!isStatic) {
      offset = wrap(index * stepWidth)
      render()
    }
  }).observe(workCarousel)

  nextBtn?.addEventListener('click', () => {
    if (isStatic || !stepWidth) return
    const currentIndex = Math.round(offset / stepWidth)
    const target = (currentIndex + 1) * stepWidth
    animateBy(target - offset)
  })

  workCarousel.addEventListener('keydown', (event) => {
    if (isStatic || !stepWidth || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    const dir = event.key === 'ArrowRight' ? 1 : -1
    const target = (Math.round(offset / stepWidth) + dir) * stepWidth
    animateBy(target - offset)
  })

  originals.forEach((card, i) => {
    card.addEventListener('focusin', () => {
      if (isStatic || !stepWidth) return
      workCarousel.scrollLeft = 0
      offset = wrap(i * stepWidth)
      render()
    })
  })

  workCarousel.addEventListener('dragstart', (event) => event.preventDefault())

  workCarousel.addEventListener('pointerdown', (event) => {
    if (isStatic || !event.isPrimary || event.button !== 0 || event.target.closest('button')) return
    stopAnim()
    pointerId = event.pointerId
    dragging = false
    dragged = false
    startX = event.clientX
    startY = event.clientY
    startOffset = offset
  })

  workCarousel.addEventListener('pointermove', (event) => {
    if (isStatic || event.pointerId !== pointerId) return
    const dx = event.clientX - startX
    const dy = event.clientY - startY
    if (!dragging) {
      if (Math.abs(dx) < 6) return
      if (Math.abs(dy) > Math.abs(dx)) { pointerId = null; return }
      dragging = true
      dragged = true
      workCarousel.classList.add('is-dragging')
      workCarousel.setPointerCapture(event.pointerId)
    }
    offset = wrap(startOffset - dx)
    render()
  })

  const release = (event) => {
    if (event.pointerId !== pointerId) return
    const dx = event.clientX - startX
    pointerId = null
    if (!dragging) return
    dragging = false
    workCarousel.classList.remove('is-dragging')
    if (isStatic || !stepWidth) return
    const baseIndex = Math.round(startOffset / stepWidth)
    const threshold = Math.min(80, stepWidth * 0.2)
    const shift = Math.abs(dx) >= threshold ? (dx < 0 ? 1 : -1) : 0
    const rawTarget = (baseIndex + shift) * stepWidth
    let delta = (rawTarget - offset) % loopWidth
    if (delta > loopWidth / 2) delta -= loopWidth
    if (delta < -loopWidth / 2) delta += loopWidth
    animateBy(delta)
  }
  workCarousel.addEventListener('pointerup', release)
  workCarousel.addEventListener('pointercancel', release)

  // Arrastrar no debe disparar el clic del enlace de la tarjeta.
  workCarousel.addEventListener('click', (event) => {
    if (!dragged) return
    dragged = false
    event.preventDefault()
  }, true)

  // Cápsula "Ver proyecto →" que sigue al cursor en PC.
  const workPill = workCarousel.querySelector('.cursor-pill')
  if (workPill && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    workCarousel.addEventListener('pointermove', (event) => {
      const rect = workCarousel.getBoundingClientRect()
      workPill.style.setProperty('--x', `${event.clientX - rect.left}px`)
      workPill.style.setProperty('--y', `${event.clientY - rect.top}px`)
    })
  }
}

// Experiencia: conteo rápido (600 ms) de las cifras al entrar en pantalla.
if (!reducedMotion) {
  const metricNodes = [...document.querySelectorAll('.exp__metrics strong')]
  if (metricNodes.length) {
    const animateMetric = (strong) => {
      const targets = [...strong.querySelectorAll(':scope > span[lang]')]
      const nodes = targets.length ? targets : [strong]
      const parsed = nodes.map((node) => {
        const raw = node.textContent.trim()
        const match = raw.match(/^([^0-9]*)([0-9][0-9.,]*)(.*)$/)
        if (!match) return null
        const [, prefix, numStr, suffix] = match
        const sep = numStr.includes('.') ? '.' : numStr.includes(',') ? ',' : ''
        const value = Number(numStr.replace(/[.,]/g, ''))
        return { node, prefix, value, sep, suffix }
      }).filter(Boolean)
      if (!parsed.length) return
      const duration = 600
      const start = performance.now()
      const fmt = (n, sep) => (sep ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep) : String(n))
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration)
        const eased = 1 - (1 - t) ** 3
        for (const item of parsed) {
          const current = Math.round(item.value * eased)
          item.node.textContent = `${item.prefix}${fmt(current, item.sep)}${item.suffix}`
        }
        if (t < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }
    const metricObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        metricObserver.unobserve(entry.target)
        animateMetric(entry.target)
      }
    }, { threshold: 0.4 })
    metricNodes.forEach((node) => metricObserver.observe(node))
  }
}


// Copiar correo.
for (const button of document.querySelectorAll('[data-copy]')) {
  let timer = 0
  button.setAttribute('aria-live', 'polite')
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

// Contacto: WhatsApp y Gmail se abren con el saludo que se lee en pantalla, en el idioma activo (cada página nombra lo que se está viendo).
// WHATSAPP: nombre de usuario sin «@» (también vale un número con código de país, solo dígitos). Vacío: el botón no sale y el correo pasa a ser el principal.
const WHATSAPP = 'cristhiannunkur'
const greeting = document.querySelector('.city__message')
if (greeting) {
  const email = document.querySelector('.city [data-copy]').dataset.copy
  const whatsapp = document.querySelector('[data-via="whatsapp"]')
  const gmail = document.querySelector('[data-via="gmail"]')
  const syncLinks = () => {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es'
    // Termina en espacio para seguir escribiendo sin corregir nada.
    const text = encodeURIComponent(`${greeting.querySelector(`[lang="${lang}"]`).textContent} `)
    const subject = encodeURIComponent(lang === 'en' ? 'Hi Cristhian, I’m writing from your portfolio' : 'Hola Cristhian, te escribo desde tu portafolio')
    whatsapp.href = `https://wa.me/${WHATSAPP}?text=${text}`
    gmail.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${subject}&body=${text}`
  }
  whatsapp.hidden = !WHATSAPP
  document.getElementById('lang-toggle').addEventListener('click', syncLinks)
  syncLinks()
}

// Arequipa hecha de caracteres: el módulo y el dibujo se descargan al acercarse a Contacto.
const citySection = document.querySelector('.city')
if (citySection) {
  const nearby = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    nearby.disconnect()
    import('./city.js').then(({ startCity }) => startCity(citySection, reducedMotion)).catch(() => { /* sin dibujo, el contacto sigue ahí */ })
  }, { rootMargin: '600px 0px' })
  nearby.observe(citySection)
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
  button.setAttribute('aria-pressed', String(button.classList.contains('is-active')))
  button.addEventListener('click', () => {
    const tag = button.dataset.filter
    filters.forEach((other) => {
      const active = other === button
      other.classList.toggle('is-active', active)
      other.setAttribute('aria-pressed', String(active))
    })
    let visibleIdx = 0
    document.querySelectorAll('[data-tags]').forEach((item) => {
      const hide = tag !== 'all' && !item.dataset.tags.split(' ').includes(tag)
      item.hidden = hide
      if (!hide) item.style.setProperty('--i', String(visibleIdx++))
    })
  })
}

// Artículos editoriales: barra de progreso de lectura, índice activo y botón para copiar código.
const articleDoc = document.querySelector('.theme-editorial .doc:has(.doc__hero)')
if (articleDoc) {
  const progressBar = document.createElement('div')
  progressBar.className = 'read-progress'
  progressBar.setAttribute('aria-hidden', 'true')
  const tint = articleDoc.style.getPropertyValue('--tint')
  if (tint) progressBar.style.setProperty('--tint', tint)
  document.body.prepend(progressBar)
  if (!CSS.supports('animation-timeline: scroll()')) {
    const syncProgress = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      progressBar.style.setProperty('--progress', String(max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0))
    }
    syncProgress()
    addEventListener('scroll', syncProgress, { passive: true })
  }

  // Resalta en el índice (.toc) la sección actual del artículo en el idioma activo.
  const tocLinks = [...articleDoc.querySelectorAll('.toc a[href^="#"]')]
  if (tocLinks.length) {
    const pairs = tocLinks
      .map((link) => [link, document.getElementById(link.getAttribute('href').slice(1))])
      .filter(([, heading]) => heading)
    const syncToc = () => {
      let currentLink = null
      const threshold = innerHeight * 0.32
      for (const [link, heading] of pairs) {
        if (heading.closest('[hidden]')) continue
        if (heading.getBoundingClientRect().top <= threshold) currentLink = link
      }
      for (const [link] of pairs) {
        if (link === currentLink) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
      }
    }
    syncToc()
    addEventListener('scroll', syncToc, { passive: true })
    document.getElementById('lang-toggle')?.addEventListener('click', syncToc)
  }
}

// Bloques de código fuente (SQL/Python): botón discreto para copiar, omitiendo diagramas ASCII.
const codeBlocks = [...document.querySelectorAll('.prose pre > code')].filter(
  (code) => !/[─│├└►]/.test(code.textContent),
)
if (codeBlocks.length) {
  const copyBtns = codeBlocks.map((code) => {
    const pre = code.parentElement
    const wrap = document.createElement('div')
    wrap.className = 'code-wrap'
    pre.before(wrap)
    wrap.append(pre)
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'code-copy'
    btn.setAttribute('aria-live', 'polite')
    let timer = 0
    const paint = () => {
      const en = document.documentElement.lang === 'en'
      const copied = btn.classList.contains('is-copied')
      btn.textContent = copied ? (en ? 'Copied ✓' : 'Copiado ✓') : (en ? 'Copy' : 'Copiar')
      btn.setAttribute('aria-label', copied ? btn.textContent : (en ? 'Copy code' : 'Copiar código'))
    }
    paint()
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent)
        btn.classList.add('is-copied')
        paint()
        clearTimeout(timer)
        timer = setTimeout(() => { btn.classList.remove('is-copied'); paint() }, 1800)
      } catch { /* portapapeles no disponible */ }
    })
    wrap.append(btn)
    return paint
  })
  document.getElementById('lang-toggle')?.addEventListener('click', () => copyBtns.forEach((fn) => fn()))
}

// Footer: "Let's ___." La frase se queda en inglés; el nombre accesible lleva esa palabra.
const swap = document.querySelector('.foot__swap')
if (swap) {
  const words = swap.dataset.words.split(',')
  const label = () => {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es'
    swap.setAttribute('aria-label', lang === 'en' ? `${swap.textContent}, change word` : `${swap.textContent}, cambiar palabra`)
  }
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  let index = Math.max(0, words.indexOf(swap.textContent))
  let typing = false
  label()
  swap.addEventListener('click', async () => {
    if (typing) return
    index = (index + 1) % words.length
    if (reducedMotion) {
      swap.textContent = words[index]
      label()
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
    removeEventListener('scroll', release)
    intro.classList.add('is-out')
    const [x, y] = event?.type === 'pointerdown' ? [event.clientX, event.clientY] : penEnd()
    // Radio final: hasta la esquina más lejana. Empieza lento y acelera hacia los bordes.
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const start = performance.now()
    const frame = (now) => {
      const progress = Math.min((now - start) / 450, 1)
      const radius = end * progress ** 2.2
      const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${radius}px, #000 ${radius + 1}px)`
      intro.style.webkitMaskImage = mask
      intro.style.maskImage = mask
      if (progress < 1) requestAnimationFrame(frame)
      else intro.remove()
    }
    requestAnimationFrame(frame)
  }
  // Usa el tiempo restante de los trazos aunque el JS llegue después del primer fotograma.
  const strokes = intro.getAnimations({ subtree: true }).filter((animation) => animation.animationName === 'intro-pen')
  const remaining = Math.max(0, ...strokes.map(({ effect, currentTime }) => effect.getComputedTiming().endTime - (currentTime ?? 0)))
  const timer = setTimeout(release, remaining + 100)
  addEventListener('pointerdown', release, { passive: true })
  addEventListener('keydown', release)
  addEventListener('scroll', release, { passive: true })
}
