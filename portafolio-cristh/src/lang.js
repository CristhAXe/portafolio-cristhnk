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

// Permite arrastrar bloques <pre> horizontalmente con el mouse en escritorio y emulación móvil.
for (const block of document.querySelectorAll('pre')) {
  let startX = 0
  let startScroll = 0
  let dragging = false

  block.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || block.scrollWidth <= block.clientWidth) return
    dragging = true
    startX = event.clientX
    startScroll = block.scrollLeft
    block.classList.add('is-dragging')
    block.setPointerCapture(event.pointerId)
  })

  block.addEventListener('pointermove', (event) => {
    if (!dragging) return
    block.scrollLeft = startScroll - (event.clientX - startX)
  })

  const stopDrag = (event) => {
    if (!dragging) return
    dragging = false
    block.classList.remove('is-dragging')
    if (block.hasPointerCapture(event.pointerId)) block.releasePointerCapture(event.pointerId)
  }

  block.addEventListener('pointerup', stopDrag)
  block.addEventListener('pointercancel', stopDrag)
}
