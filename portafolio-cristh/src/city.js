// Arequipa hecha de caracteres: convierte el dibujo en líneas (Misti y Plaza de Armas) en símbolos de código.
// Lo carga main.js solo cuando la sección de contacto está cerca de la pantalla.
import drawing from './assets/contacto/arequipa.webp'

// Siluetas en fracciones del dibujo (0–1): qué celdas son volcán y cuáles catedral.
const MISTI = [[0, 0.23], [0.14, 0.226], [0.26, 0.243], [0.283, 0.236], [0.317, 0.233], [0.35, 0.203], [0.387, 0.163], [0.433, 0.098], [0.454, 0.059], [0.467, 0.04], [0.483, 0.032], [0.5, 0.04], [0.51, 0.038], [0.528, 0.063], [0.577, 0.14], [0.594, 0.167], [0.62, 0.196], [0.651, 0.218], [0.67, 0.223], [0.686, 0.216], [0.726, 0.24], [0.865, 0.231], [1, 0.237], [1, 1], [0, 1]]
const CATHEDRAL = [[0.345, 0.822], [0.345, 0.732], [0.377, 0.711], [0.378, 0.684], [0.382, 0.675], [0.382, 0.637], [0.39, 0.607], [0.398, 0.637], [0.399, 0.675], [0.403, 0.71], [0.403, 0.72], [0.465, 0.689], [0.465, 0.652], [0.469, 0.645], [0.469, 0.62], [0.476, 0.58], [0.484, 0.62], [0.485, 0.645], [0.489, 0.69], [0.5, 0.696], [0.519, 0.711], [0.549, 0.72], [0.549, 0.793], [0.5, 0.816], [0.4, 0.868], [0.378, 0.861], [0.35, 0.826]]
const CODE = '{}[]()<>/=+*01;:&|%$'
const WALLS = 'hablemos' // los muros de la catedral se rellenan con esta palabra
const SAMPLE_W = 8 // píxeles del dibujo que se leen por celda
const SAMPLE_H = 12
const COLUMNS = 260 // símbolos a lo ancho del dibujo: con más pantalla crecen, no se multiplican
const LIGHT = 118 // radio de la luz que sigue al puntero, para celdas de 5 px
const INTRO = 1900
const WAVE = 1400

const inside = (x, y, shape) => {
  let hit = false
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i]
    const [bx, by] = shape[j]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit
  }
  return hit
}

// Símbolo que sigue la dirección de la línea; '#' o '+' donde se cruzan varias.
const strokeFor = (xx, yy, xy, mean, sky) => {
  const coherence = Math.hypot(xx - yy, 2 * xy) / (xx + yy + 1)
  if (coherence < 0.25) return mean > 70 ? '#' : '+'
  const angle = ((0.5 * Math.atan2(2 * xy, xx - yy) * 180) / Math.PI + 270) % 180
  if (angle < 20 || angle > 160) return sky ? '~' : '-'
  if (angle < 70) return '\\'
  return angle < 110 ? '|' : '/'
}

const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) })

// Desenfoque sin ctx.filter (Safari no lo tiene): reduce a la mitad varias veces y vuelve a ampliar suavizando.
const blurred = (source, steps) => {
  let current = source
  const resize = (factor) => {
    const next = canvasOf(current.width * factor, current.height * factor)
    const nextCtx = next.getContext('2d')
    nextCtx.imageSmoothingQuality = 'high'
    nextCtx.drawImage(current, 0, 0, next.width, next.height)
    current = next
  }
  for (let i = 0; i < steps; i++) resize(0.5)
  for (let i = 0; i < steps; i++) resize(2)
  return current
}

// Aplica un degradado de opacidad: stops = [[posición, opacidad], …].
const faded = (target, stops, vertical) => {
  const targetCtx = target.getContext('2d')
  const gradient = targetCtx.createLinearGradient(0, 0, vertical ? 0 : target.width, vertical ? target.height : 0)
  for (const [at, alpha] of stops) gradient.addColorStop(at, `rgba(0,0,0,${alpha})`)
  targetCtx.globalCompositeOperation = 'destination-in'
  targetCtx.fillStyle = gradient
  targetCtx.fillRect(0, 0, target.width, target.height)
  targetCtx.globalCompositeOperation = 'source-over'
  return target
}

export async function startCity(section, still) {
  const canvas = section.querySelector('canvas')
  // Copia quieta y desenfocada. Se calcula una vez: un filter en CSS se repetiría en cada cuadro.
  const soft = document.createElement('canvas')
  soft.className = 'city__soft'
  canvas.parentElement.append(soft)
  const ctx = canvas.getContext('2d')
  const base = document.createElement('canvas') // capa fija: la ciudad en reposo
  const baseCtx = base.getContext('2d')
  const style = getComputedStyle(section)
  const channels = (name) => {
    ctx.fillStyle = style.getPropertyValue(name).trim()
    return [1, 3, 5].map((i) => parseInt(ctx.fillStyle.slice(i, i + 2), 16))
  }
  const white = channels('--fg')
  const red = channels('--accent')
  const mix = (amount, alpha) => `rgba(${white.map((v, i) => Math.round(v + (red[i] - v) * amount)).join()},${alpha.toFixed(2)})`

  const image = new Image()
  image.src = drawing
  await image.decode()

  let cells = []
  let width = 0
  let height = 0
  let size = 0
  let scale = 1 // tamaño de la celda respecto a 5 px
  let center = 0.5
  let reach = LIGHT
  const ratio = Math.min(2, devicePixelRatio || 1)
  const setFont = (target) => {
    target.font = `600 ${size}px ui-monospace, Consolas, monospace`
    target.textAlign = 'center'
    target.textBaseline = 'middle'
  }

  const build = () => {
    if (canvas.offsetWidth === width && canvas.offsetHeight === height) return
    width = canvas.offsetWidth
    height = canvas.offsetHeight
    if (!width) return
    const stacked = width <= 700
    center = stacked ? 0.5 : 0.69
    const imageW = stacked ? Math.max(760, width * 1.1) : Math.max(860, Math.min(width * 0.9, height * 2.32))
    const cellW = Math.max(stacked ? 4.2 : 4.6, imageW / COLUMNS)
    scale = cellW / 5
    reach = LIGHT * Math.max(0.85, scale)
    const cellH = cellW * 1.5
    size = cellH * 1.12
    for (const target of [canvas, base, soft]) {
      target.width = width * ratio
      target.height = height * ratio
    }
    const cols = Math.ceil(width / cellW)
    const rows = Math.ceil(height / cellH)
    const imageH = (imageW * image.naturalHeight) / image.naturalWidth
    const left = width * center - imageW * 0.485
    const top = Math.max(14, (height - imageH) / 2)

    const probe = document.createElement('canvas')
    probe.width = cols * SAMPLE_W
    probe.height = rows * SAMPLE_H
    const probeCtx = probe.getContext('2d', { willReadFrequently: true })
    const sx = SAMPLE_W / cellW
    const sy = SAMPLE_H / cellH
    probeCtx.imageSmoothingQuality = 'high'
    probeCtx.fillRect(0, 0, probe.width, probe.height)
    probeCtx.drawImage(image, left * sx, top * sy, imageW * sx, imageH * sy)
    const { data } = probeCtx.getImageData(0, 0, probe.width, probe.height)
    const at = (x, y) => data[(Math.min(probe.height - 1, y) * probe.width + Math.min(probe.width - 1, x)) * 4]

    cells = []
    let letter = 0
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const u = ((col + 0.5) * cellW - left) / imageW
        const v = ((row + 0.5) * cellH - top) / imageH
        if (v > 1 || u < 0 || u > 1) continue
        let max = 0
        let sum = 0
        let xx = 0
        let yy = 0
        let xy = 0
        for (let y = row * SAMPLE_H; y < (row + 1) * SAMPLE_H; y++) {
          for (let x = col * SAMPLE_W; x < (col + 1) * SAMPLE_W; x++) {
            const value = at(x, y)
            const dx = at(x + 1, y) - value
            const dy = at(x, y + 1) - value
            sum += value
            max = Math.max(max, value)
            xx += dx * dx
            yy += dy * dy
            xy += dx * dy
          }
        }
        const mean = sum / (SAMPLE_W * SAMPLE_H)
        const sky = v < 0.27
        const cathedral = inside(u, v, CATHEDRAL)
        const minMax = sky ? 64 : v < 0.36 ? 58 : cathedral ? 120 : 62
        const minMean = cathedral ? 20 : sky ? 4 : 7
        let char = ''
        let alpha = 0
        let lit = false
        if (max > minMax && mean > minMean) {
          char = strokeFor(xx, yy, xy, mean, sky)
          const depth = v < 0.36 ? 0.55 : v < 0.55 ? 0.5 : max > 185 ? 0.95 : 0.52
          alpha = cathedral ? 0.98 : sky ? 0.92 : Math.min(0.85, (max / 235) ** 1.25 * depth)
        } else if (cathedral) {
          char = WALLS[letter++ % WALLS.length]
          alpha = 0.42
        } else if (sky && (col + row * 2) % 3 === 0 && inside(u, v, MISTI)) {
          char = v < 0.085 ? '*' : '.'
          alpha = v < 0.085 ? 0.6 : 0.2
        }
        if (!char) continue
        const hash = ((col * 73856093) ^ (row * 19349663)) >>> 0
        if (!cathedral && v > 0.4 && hash % 70 === 0) {
          char = '#'
          lit = true
        }
        // En pantallas muy anchas el dibujo no llega a los bordes: se apaga hacia sus lados.
        const edge = Math.min(1, Math.min(u, 1 - u) / 0.05)
        cells.push({ x: (col + 0.5) * cellW, y: (row + 0.5) * cellH, char, alpha: alpha * edge, lit, cathedral, seed: (hash % 1000) / 1000 })
      }
    }
    baseCtx.setTransform(ratio, 0, 0, ratio, 0, 0)
    setFont(baseCtx)
    for (const cell of cells) {
      if (cell.lit && !still) continue
      baseCtx.fillStyle = mix(cell.lit ? 1 : 0, cell.lit ? 0.9 : cell.alpha)
      baseCtx.fillText(cell.char, cell.x, cell.y)
    }
    const softCtx = soft.getContext('2d')
    const layers = stacked
      ? [[2, [[0.58, 0], [0.8, 1]]]]
      : [[2, [[0.3, 0], [0.46, 1], [0.5, 1], [0.68, 0]]], [4, [[0.22, 0.8], [0.48, 0]]]]
    for (const [steps, stops] of layers) {
      softCtx.drawImage(faded(blurred(base, steps), stops, stacked), 0, 0, soft.width, soft.height)
    }
    faded(soft, [[0, 0], [0.09, 1], [stacked ? 0.62 : 0.84, 1], [1, 0]], true)
  }

  const begin = () => {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    setFont(ctx)
  }
  const codeFor = (cell, tick) => CODE[Math.floor(cell.seed * 999 + tick) % CODE.length]

  build()
  if (still) {
    const draw = () => { build(); begin(); ctx.drawImage(base, 0, 0, width, height) }
    draw()
    new ResizeObserver(draw).observe(canvas)
    return
  }
  new ResizeObserver(build).observe(canvas)

  let started = 0
  let pointer = null
  let freeAt = 0
  let light = [width * center, height * 0.5]
  let waves = []
  const locate = (event) => {
    const box = canvas.getBoundingClientRect()
    return [event.clientX - box.left, event.clientY - box.top]
  }
  section.addEventListener('pointermove', (event) => {
    pointer = locate(event)
    freeAt = performance.now() + 2400
  })
  section.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('a, button')) waves.push([...locate(event), performance.now()])
  })

  // Entrada: cae código rojo que se ordena de abajo hacia arriba.
  const drawIntro = (time) => {
    for (const cell of cells) {
      const progress = time / 1500 - cell.seed * 0.55 - (1 - cell.y / height) * 0.25
      if (progress <= 0) continue
      const settled = progress >= 0.22
      ctx.fillStyle = settled ? mix(cell.lit ? 1 : 0, cell.lit ? 0.9 : cell.alpha) : mix(1, 0.9)
      ctx.fillText(settled ? cell.char : codeFor(cell, time / 45), cell.x, settled ? cell.y : cell.y - (1 - progress / 0.22) * 26 * scale)
    }
  }

  const drawCity = (now) => {
    waves = waves.filter(([, , at]) => now - at < WAVE)
    const goal = now > freeAt || !pointer
      ? [width * (center + Math.sin(now / 2600) * 0.17), height * (0.55 + Math.sin(now / 1900 + 1) * 0.12)]
      : pointer
    light = light.map((value, i) => value + (goal[i] - value) * 0.1)
    const [lx, ly] = light

    // Sin ondas basta con copiar la capa fija y redibujar lo que toca la luz.
    if (!waves.length) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, width, height)
      ctx.arc(lx, ly, reach, 0, Math.PI * 2)
      ctx.clip('evenodd')
      ctx.drawImage(base, 0, 0, width, height)
      ctx.restore()
    }
    const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, reach * 1.5)
    glow.addColorStop(0, mix(1, 0.3))
    glow.addColorStop(1, mix(1, 0))
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = glow
    ctx.fillRect(lx - reach * 1.5, ly - reach * 1.5, reach * 3, reach * 3)
    ctx.globalCompositeOperation = 'source-over'

    for (const cell of cells) {
      const dx = cell.x - lx
      const dy = cell.y - ly
      const distance = Math.hypot(dx, dy) || 1
      if (distance >= reach && cell.lit) {
        ctx.fillStyle = mix(1, 0.35 + 0.6 * Math.max(0, Math.sin(now / 700 + cell.seed * 40)))
        ctx.fillText(cell.char, cell.x, cell.y)
        continue
      }
      if (distance >= reach && !waves.length) continue
      let power = 0
      let x = cell.x
      let y = cell.y
      if (distance < reach) {
        power = 1 - distance / reach
        const bend = Math.sin(power * Math.PI) * 9 * scale
        x += (dx / distance) * bend
        y += (dy / distance) * bend
      }
      for (const [wx, wy, at] of waves) {
        const nx = cell.x - wx
        const ny = cell.y - wy
        const radius = Math.hypot(nx, ny) || 1
        const near = 1 - Math.abs(radius - (now - at) * 0.62 * scale) / (46 * scale)
        if (near <= 0) continue
        const push = near * 24 * scale * (1 - (now - at) / WAVE)
        x += (nx / radius) * push
        y += (ny / radius) * push
        power = Math.max(power, near)
      }
      const scrambled = power > 0.35 && !cell.cathedral && Math.sin(now / 260 + cell.seed * 60) > 0.1
      ctx.fillStyle = mix(Math.min(1, power * 0.85), Math.min(1, cell.alpha + power * 0.75))
      ctx.fillText(scrambled ? codeFor(cell, now / 190) : cell.char, x, y)
    }
  }

  let frame = 0
  const step = (now) => {
    started ||= now
    begin()
    if (now - started < INTRO) drawIntro(now - started)
    else drawCity(now)
    frame = requestAnimationFrame(step)
  }
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) frame = requestAnimationFrame(step)
  }, { threshold: 0.15 }).observe(section)
}
