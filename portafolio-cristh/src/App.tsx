import { useEffect, useState } from 'react'
import { Hero } from './components/Hero/Hero'
import { Navbar } from './components/Navbar/Navbar'
import { NoteArticle, NotesSection } from './components/Notes/Notes'
import { PageTemplate } from './components/PageTemplate/PageTemplate'
import './App.css'
import './scroll-animations.css'

export type PageId = 'inicio' | 'proyectos' | 'notas' | 'sobre-mi' | 'contacto'
export type Language = 'es' | 'en'

function App() {
  const [hash, setHash] = useState(() => window.location.hash)
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('portfolio-language') === 'en' ? 'en' : 'es')

  const noteSlug = hash.startsWith('#notas/') ? hash.slice('#notas/'.length) : null

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', updateHash)
    return () => window.removeEventListener('hashchange', updateHash)
  }, [])

  // Tras cambiar de vista, el navegador no encuentra el ancla: el scroll se hace aquí.
  useEffect(() => {
    if (noteSlug) window.scrollTo(0, 0)
    else if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, noteSlug])

  useEffect(() => {
    localStorage.setItem('portfolio-language', language)
    document.documentElement.lang = language
  }, [language])

  return (
    <>
      <Navbar language={language} onLanguageChange={setLanguage} />
      <a className="skip-link" href="#main-content">
        {language === 'es' ? 'Ir al contenido' : 'Skip to content'}
      </a>
      <main id="main-content" tabIndex={-1}>
        {noteSlug ? (
          <NoteArticle slug={noteSlug} language={language} />
        ) : (
          <>
            <Hero language={language} />
            <PageTemplate page="proyectos" language={language} />
            <NotesSection language={language} />
            <PageTemplate page="sobre-mi" language={language} />
            <PageTemplate page="contacto" language={language} />
          </>
        )}
      </main>
      <footer className="site-footer">
        <p>© 2026 Cristhian Nunoncca Kuriaki</p>
        <a href="#inicio">{language === 'es' ? 'Volver arriba ↑' : 'Back to top ↑'}</a>
      </footer>
    </>
  )
}

export default App
