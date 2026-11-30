// El idioma y tema iniciales los aplica el script en línea; aquí se guardan los cambios.
for (const lang of ['es', 'en']) {
  document.getElementById(`lang-${lang}`).addEventListener('change', () => {
    localStorage.setItem('portfolio-language', lang)
    document.documentElement.lang = lang
  })
}

const themeToggle = document.getElementById('theme-toggle')
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    localStorage.setItem('portfolio-theme', next)
  })
}

// Permite arrastrar bloques <pre> horizontalmente con clic central o Alt+arrastre,
// dejando libre el arrastre primario del mouse para seleccionar y copiar texto.
const DRAG_THRESHOLD = 4

for (const block of document.querySelectorAll('pre')) {
  let startX = 0
  let startScroll = 0
  let pointerId = null
  let dragging = false

  block.addEventListener('mousedown', (event) => {
    if (event.button === 1 && block.scrollWidth > block.clientWidth) {
      event.preventDefault()
    }
  })

  block.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || block.scrollWidth <= block.clientWidth) return
    const isPanGesture = event.button === 1 || (event.button === 0 && event.altKey)
    if (!isPanGesture) return
    pointerId = event.pointerId
    startX = event.clientX
    startScroll = block.scrollLeft
    dragging = false
  })

  const stopDrag = (event) => {
    if (pointerId !== event.pointerId) return
    pointerId = null
    if (!dragging) return
    dragging = false
    block.classList.remove('is-dragging')
    if (block.hasPointerCapture(event.pointerId)) block.releasePointerCapture(event.pointerId)
  }

  block.addEventListener('pointermove', (event) => {
    if (pointerId !== event.pointerId) return
    if ((event.buttons & 5) === 0) {
      stopDrag(event)
      return
    }
    const deltaX = event.clientX - startX
    if (!dragging) {
      if (Math.abs(deltaX) < DRAG_THRESHOLD) return
      dragging = true
      window.getSelection()?.removeAllRanges()
      block.classList.add('is-dragging')
      block.setPointerCapture(event.pointerId)
    }
    block.scrollLeft = startScroll - deltaX
  })

  block.addEventListener('pointerup', stopDrag)
  block.addEventListener('pointercancel', stopDrag)
}

for (const btn of document.querySelectorAll('[data-copy]')) {
  let timer = 0
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy)
      btn.classList.add('is-copied')
      clearTimeout(timer)
      timer = setTimeout(() => btn.classList.remove('is-copied'), 1800)
    } catch {
      window.location.href = `mailto:${btn.dataset.copy}`
    }
  })
}

// Proyectos: cada ficha aparece al entrar en pantalla y sus cifras [data-count] suben desde 0.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const revealItems = document.querySelectorAll('.pgrid, .project')
if (!reducedMotion && revealItems.length && 'IntersectionObserver' in window) {
  const countUp = (el) => {
    const final = el.textContent
    const target = Number.parseInt(final.replace(/\D/g, ''), 10)
    const separator = final.match(/\d([.,])\d/)?.[1] ?? ''
    const start = performance.now()
    const step = (now) => {
      const progress = Math.min((now - start) / 900, 1)
      const value = Math.round(target * (1 - (1 - progress) ** 3))
      el.textContent = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator)
      if (progress < 1) requestAnimationFrame(step)
      else el.textContent = final
    }
    requestAnimationFrame(step)
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('is-visible')
      entry.target.querySelectorAll('[data-count]').forEach(countUp)
      observer.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -10% 0px' })

  for (const item of revealItems) {
    item.classList.add('reveal')
    observer.observe(item)
  }
}

// Inicio: duplica cada fila del stack para que el carrusel gire sin cortes; la copia no es enfocable.
if (!reducedMotion) {
  for (const marquee of document.querySelectorAll('.marquee')) {
    const track = marquee.querySelector('.marquee__track')
    for (const item of [...track.children]) {
      const copy = item.cloneNode(true)
      copy.setAttribute('aria-hidden', 'true')
      copy.inert = true
      track.append(copy)
    }
    marquee.classList.add('is-running')
  }
}

// Proyectos, vista Lista: la vista previa sigue al cursor y cada fila abre su tarjeta en el panel.
const projectList = document.querySelector('.plist')
if (projectList) {
  projectList.addEventListener('pointermove', (event) => {
    const rect = projectList.getBoundingClientRect()
    projectList.style.setProperty('--x', `${event.clientX - rect.left}px`)
    projectList.style.setProperty('--y', `${event.clientY - rect.top}px`)
  })

  for (const link of projectList.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', () => {
      document.getElementById('view-panel').checked = true
    })
  }
}

// "Let's build.": al hacer clic, la palabra se borra y se escribe la siguiente, como si alguien la tecleara.
const wordBtn = document.querySelector('.footer__word')
if (wordBtn) {
  const words = wordBtn.dataset.words.split(',')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  // Cada visita muestra la palabra siguiente a la última vista.
  const lastIndex = Number.parseInt(localStorage.getItem('portfolio-word'), 10)
  let index = Number.isNaN(lastIndex) ? 0 : (lastIndex + 1) % words.length
  wordBtn.textContent = words[index]
  localStorage.setItem('portfolio-word', index)
  let typing = false

  wordBtn.addEventListener('click', async () => {
    if (typing) return
    index = (index + 1) % words.length
    localStorage.setItem('portfolio-word', index)
    const next = words[index]
    if (reduced) {
      wordBtn.textContent = next
      return
    }
    typing = true
    wordBtn.classList.add('is-typing')
    while (wordBtn.textContent) {
      wordBtn.textContent = wordBtn.textContent.slice(0, -1)
      await wait(55)
    }
    await wait(220)
    for (const char of next) {
      wordBtn.textContent += char
      await wait(90 + Math.random() * 70)
    }
    await wait(500)
    wordBtn.classList.remove('is-typing')
    typing = false
  })
}

// Lluvia de píxeles interactiva en el fondo del footer (Canvas 2D, 0 dependencias).
const footerEl = document.querySelector('footer')
if (footerEl) {
  const canvas = document.createElement('canvas')
  canvas.className = 'footer__rain'
  canvas.setAttribute('aria-hidden', 'true')
  footerEl.prepend(canvas)

  const ctx = canvas.getContext('2d')
  if (ctx) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: -999, y: -999, active: false }
    let width = 0
    let height = 0
    let visible = true
    let rafId = 0
    let drops = []
    let sparks = []

    const colors = () => {
      const s = getComputedStyle(footerEl)
      return {
        accent: s.getPropertyValue('--accent').trim() || '#c43e00',
        muted: s.getPropertyValue('--muted').trim() || '#6b6b65',
      }
    }

    const makeDrop = (randomY = false) => {
      const size = Math.random() < 0.7 ? 3 : 5
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -size - Math.random() * 40,
        vx: 0,
        vy: 0.45 + Math.random() * 0.95,
        size,
        accent: Math.random() < 0.2,
        alpha: 0.16 + Math.random() * 0.28,
      }
    }

    const resize = () => {
      const rect = footerEl.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(64, Math.max(24, Math.floor(width / 16)))
      drops = Array.from({ length: count }, () => makeDrop(true))
    }

    const burst = (x, y) => {
      for (let i = 0; i < 14; i += 1) {
        const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.4
        const speed = 1 + Math.random() * 2.4
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: Math.random() < 0.5 ? 3 : 4,
          life: 1,
        })
      }
    }

    const render = () => {
      const { accent, muted } = colors()
      ctx.clearRect(0, 0, width, height)

      for (const d of drops) {
        if (!reduced) {
          if (pointer.active) {
            const dx = d.x - pointer.x
            const dy = d.y - pointer.y
            const distSq = dx * dx + dy * dy
            if (distSq > 0 && distSq < 6400) {
              const force = (80 - Math.sqrt(distSq)) / 80
              d.vx += (dx / Math.sqrt(distSq)) * force * 0.55
            }
          }
          d.vx *= 0.92
          d.x += d.vx
          d.y += d.vy
          if (d.y > height + d.size || d.x < -20 || d.x > width + 20) {
            Object.assign(d, makeDrop(false))
          }
        }
        const near = pointer.active && (d.x - pointer.x) ** 2 + (d.y - pointer.y) ** 2 < 6400
        ctx.globalAlpha = near ? 0.85 : d.alpha
        ctx.fillStyle = d.accent || near ? accent : muted
        ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size)
      }

      if (!reduced && sparks.length) {
        const next = []
        for (const sp of sparks) {
          sp.x += sp.vx
          sp.y += sp.vy
          sp.vy += 0.06
          sp.life -= 0.025
          if (sp.life > 0) {
            ctx.globalAlpha = sp.life * 0.9
            ctx.fillStyle = accent
            ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size)
            next.push(sp)
          }
        }
        sparks = next
      }

      ctx.globalAlpha = 1
      if (!reduced && visible) rafId = requestAnimationFrame(render)
    }

    const start = () => {
      if (reduced) {
        render()
        return
      }
      if (!rafId && visible) rafId = requestAnimationFrame(render)
    }

    resize()
    start()

    footerEl.addEventListener('pointermove', (event) => {
      const rect = footerEl.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
    })

    footerEl.addEventListener('pointerleave', () => {
      pointer.active = false
    })

    footerEl.addEventListener('click', (event) => {
      if (reduced) return
      const rect = footerEl.getBoundingClientRect()
      burst(event.clientX - rect.left, event.clientY - rect.top)
    })

    new ResizeObserver(resize).observe(footerEl)
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) start()
        else if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      }).observe(footerEl)
    }
  }
}
