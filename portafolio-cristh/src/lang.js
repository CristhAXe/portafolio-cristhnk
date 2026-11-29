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
