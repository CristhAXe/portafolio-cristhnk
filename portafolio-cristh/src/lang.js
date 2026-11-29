// Mantiene el idioma entre páginas con la misma clave que el portafolio principal.
const key = 'portfolio-language'
const apply = (lang) => {
  document.getElementById(`lang-${lang}`).checked = true
  document.documentElement.lang = lang
}

apply(localStorage.getItem(key) === 'en' ? 'en' : 'es')

for (const lang of ['es', 'en']) {
  document.getElementById(`lang-${lang}`).addEventListener('change', () => {
    localStorage.setItem(key, lang)
    apply(lang)
  })
}
