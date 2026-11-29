// El idioma inicial lo aplica un script en línea de cada página; aquí solo se guardan los cambios.
for (const lang of ['es', 'en']) {
  document.getElementById(`lang-${lang}`).addEventListener('change', () => {
    localStorage.setItem('portfolio-language', lang)
    document.documentElement.lang = lang
  })
}
