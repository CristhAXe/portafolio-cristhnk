// Marcador del pie: una rejilla de puntos que da la hora de Arequipa y, al señalar un rol o un enlace, escribe su prueba.
// Los textos viven en el HTML (`<b>` lo que se escribe, `<i>` la explicación), así también los lee un lector de pantalla.
const LIMA = 'America/Lima'
const CELL = 10 // píxeles por punto al dibujar el texto antes de pasarlo a la rejilla

export function startFoot(foot, reducedMotion) {
  const panel = foot.querySelector('.foot__panel')
  const canvas = panel.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const colon = [...panel.querySelectorAll('.foot__dot')]
  const guide = foot.querySelector('.foot__guide')
  const diff = foot.querySelector('.foot__diff')
  const english = () => document.documentElement.lang === 'en'
  const ink = getComputedStyle(foot).color

  let width, cols, rows, pitch, target, current, speed, gap
  let active = null, frame = 0, last = 0, shown = '', touch = false, leaving = 0

  const limaTime = () => new Intl.DateTimeFormat('en-GB', { timeZone: LIMA, hour: '2-digit', minute: '2-digit' }).format(new Date()).split(':')
  // Horas que el visitante lleva de ventaja, con cambios de horario y medias horas incluidos.
  const hoursAhead = () => {
    const now = new Date()
    const wall = (timeZone) => new Date(now.toLocaleString('en-US', { timeZone }))
    return Math.round((wall() - wall(LIMA)) / 9e5) / 4
  }

  // Dibuja en grande y lo pasa a la rejilla: 1 = punto encendido.
  const toGrid = (draw) => {
    const sheet = document.createElement('canvas')
    sheet.width = cols * CELL
    sheet.height = rows * CELL
    const pen = sheet.getContext('2d', { willReadFrequently: true })
    draw(pen)
    const { data } = pen.getImageData(0, 0, sheet.width, sheet.height)
    const grid = new Float32Array(cols * rows)
    for (let i = 0; i < grid.length; i++) {
      const left = (i % cols) * CELL
      const top = ((i / cols) | 0) * CELL
      let alpha = 0
      for (let y = 1; y < CELL; y += 2) for (let x = 1; x < CELL; x += 2) alpha += data[((top + y) * sheet.width + left + x) * 4 + 3]
      grid[i] = alpha > 3000 ? 1 : 0
    }
    return grid
  }
  const setSize = (pen, size) => { pen.font = `600 ${size}px "Inter Tight", Arial, sans-serif` }
  const maxSize = () => ((rows - 4) * CELL) / 0.73

  // La hora deja el hueco de los dos puntos, que son elementos aparte: el de abajo es el que crece.
  const clockGrid = (hours, minutes) => toGrid((pen) => {
    const size = maxSize()
    setSize(pen, size)
    pen.textAlign = 'center'
    const digit = pen.measureText('0').width
    const total = digit * 4 + size * 0.42
    const base = (rows * CELL + size * 0.73) / 2
    ;[...hours].forEach((n, i) => pen.fillText(n, CELL + digit * (i + 0.5), base))
    ;[...minutes].forEach((n, i) => pen.fillText(n, CELL + total - digit * (1.5 - i), base))
    gap = { x: 1 + total / 2 / CELL, y: rows / 2, half: (size * 0.2) / CELL, radius: (size * 0.085) / CELL }
  })
  // El tamaño cuenta tildes y rabos (á, g, y) para que ninguno se corte.
  const wordGrid = (word) => toGrid((pen) => {
    let size = maxSize() + 2
    let box
    do {
      size -= 2
      setSize(pen, size)
      pen.letterSpacing = `${-size * 0.02}px`
      box = pen.measureText(word)
    } while (box.width > (cols - 2) * CELL || box.actualBoundingBoxAscent + box.actualBoundingBoxDescent > (rows - 1.5) * CELL)
    pen.fillText(word, CELL, (rows * CELL + box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2)
  })
  const inColon = (i) => {
    const dx = (i % cols) + 0.5 - gap.x
    const dy = Math.abs(((i / cols) | 0) + 0.5 - gap.y) - gap.half
    return Math.hypot(dx, dy) < gap.radius * 1.25
  }

  const clockNote = () => {
    const ahead = hoursAhead()
    const hours = String(Math.abs(ahead)).replace('.', english() ? '.' : ',')
    if (!ahead) return english() ? 'same as yours' : 'la misma que la tuya'
    if (english()) return ahead > 0 ? `${hours} h behind you` : `${hours} h ahead of you`
    return ahead > 0 ? `${hours} h menos que tú` : `${hours} h más que tú`
  }
  const write = (el, text) => { if (el.textContent !== text) el.textContent = text }

  function compose() {
    const [hours, minutes] = limaTime()
    target = clockGrid(hours, minutes)
    colon.forEach((dot, i) => {
      const size = `${2 * gap.radius * pitch}px`
      Object.assign(dot.style, { width: size, height: size, left: `${(gap.x - gap.radius) * pitch}px`, top: `${(gap.y + (i ? gap.half : -gap.half) - gap.radius) * pitch}px` })
    })
    if (active) {
      const proof = active.lang ? active : active.querySelector(`[lang="${english() ? 'en' : 'es'}"]`)
      target = wordGrid(proof.querySelector('b').textContent)
      const more = active.closest('.foot__roles') ? (english() ? '. See case →' : '. Ver caso →') : ''
      write(guide, proof.querySelector('i').textContent + more)
      write(diff, '')
    } else {
      write(guide, english() ? 'My time in Arequipa' : 'Mi hora en Arequipa')
      write(diff, clockNote())
    }
    panel.setAttribute('aria-label', `${hours}:${minutes}, Arequipa`)
  }

  function draw() {
    ctx.clearRect(0, 0, width, rows * pitch)
    ctx.fillStyle = ink
    current.forEach((on, i) => {
      if (!active && inColon(i)) return
      ctx.globalAlpha = 0.2 + 0.8 * on
      ctx.beginPath()
      ctx.arc(((i % cols) + 0.5) * pitch, (((i / cols) | 0) + 0.5) * pitch, pitch * (0.13 + 0.3 * on), 0, 7)
      ctx.fill()
    })
  }
  function step(now) {
    const dt = Math.max(0, Math.min(0.033, (now - last) / 1000))
    last = now
    let moving = !dt // el primer cuadro puede llegar con tiempo cero: no es el final
    for (let i = 0; i < current.length; i++) {
      const left = target[i] - current[i]
      if (Math.abs(left) > 0.01) {
        current[i] += left * Math.min(1, dt * speed[i])
        moving = true
      } else current[i] = target[i]
    }
    draw()
    frame = moving ? requestAnimationFrame(step) : 0
  }
  function play() {
    if (reducedMotion) {
      current = Float32Array.from(target)
      draw()
    } else if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
  }
  // Columnas y filas se definen en el CSS (`--cols`, `--rows`), que también reserva el alto.
  function resize() {
    const style = getComputedStyle(canvas)
    width = canvas.clientWidth
    cols = +style.getPropertyValue('--cols')
    rows = +style.getPropertyValue('--rows')
    pitch = width / cols
    const ratio = Math.min(devicePixelRatio || 1, 3)
    canvas.width = width * ratio
    canvas.height = rows * pitch * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    compose()
    current = Float32Array.from(target)
    speed = Float32Array.from(current, () => 6 + Math.random() * 10)
    draw()
  }

  function select(link) {
    if (link === active) return
    active?.classList.remove('is-on')
    active = link
    active?.classList.add('is-on')
    foot.classList.toggle('is-red', !!active)
    compose()
    play()
  }
  // En pantallas bajas la barra fija taparía el marcador.
  const reveal = () => {
    const hidden = panel.getBoundingClientRect().top - 72
    if (hidden < 0) scrollBy({ top: hidden, behavior: reducedMotion ? 'auto' : 'smooth' })
  }
  const linkOf = (event) => event.target.closest('.foot__big a')

  // Mouse y teclado: señalar muestra la prueba y pulsar abre el enlace.
  foot.addEventListener('pointerover', (event) => { if (event.pointerType !== 'touch') select(linkOf(event)) })
  foot.addEventListener('pointerleave', (event) => { if (event.pointerType !== 'touch') select(null) })
  foot.addEventListener('focusin', (event) => { if (!touch) select(linkOf(event)) })
  foot.addEventListener('focusout', () => { if (!touch) select(null) })
  // Táctil: un rol se muestra con el primer toque y se abre con el segundo; los enlaces se muestran y se abren solos.
  addEventListener('pointerdown', (event) => {
    touch = event.pointerType === 'touch'
    if (touch && !event.target.closest('.foot__big a')) select(null)
  }, true)
  foot.addEventListener('click', (event) => {
    const link = linkOf(event)
    if (!link || !touch) return
    clearTimeout(leaving)
    if (link.closest('.foot__roles')) {
      if (link === active) return
      event.preventDefault()
      select(link)
      reveal()
    } else if (!reducedMotion) {
      event.preventDefault()
      select(link)
      reveal()
      leaving = setTimeout(() => {
        const tab = open(link.href, '_blank')
        if (tab) tab.opener = null
        else location.href = link.href
        leaving = setTimeout(() => select(null), 1500)
      }, 750)
    }
  })

  resize()
  setInterval(() => {
    const now = limaTime().join()
    if (now === shown) return
    shown = now
    compose()
    play()
  }, 1000)
  document.fonts.load('600 40px "Inter Tight"').then(resize)
  document.fonts.addEventListener('loadingdone', resize)
  new ResizeObserver(() => { if (canvas.clientWidth !== width) resize() }).observe(panel)
  new MutationObserver(() => { compose(); play() }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
}
