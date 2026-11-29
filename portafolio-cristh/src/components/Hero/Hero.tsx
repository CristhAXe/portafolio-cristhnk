import { EditorialTitle } from '../EditorialTitle/EditorialTitle'
import chalkAnimal from '../../assets/chalk-animal.png'
import { cvUrls } from '../../cv'
import './Hero.css'
import type { Language } from '../../App'

const copy = {
  es: {
    statement: 'Construyo la parte del producto que no se ve y no puede fallar: cargas contables idempotentes, migraciones y APIs con IA aplicada.',
    detail: 'Python · FastAPI · PostgreSQL · SQLAlchemy · Alembic',
    projects: 'Ver proyectos',
    cv: 'CV (PDF)',
    experience: '10 meses de experiencia',
    focus: ['Software Engineer', 'Backend Python · FastAPI · IA aplicada'],
  },
  en: {
    statement: 'I build the part of the product nobody sees and that cannot fail: idempotent accounting loads, migrations and APIs with applied AI.',
    detail: 'Python · FastAPI · PostgreSQL · SQLAlchemy · Alembic',
    projects: 'View projects',
    cv: 'CV (PDF)',
    experience: '10 months of experience',
    focus: ['Software Engineer', 'Backend Python · FastAPI · Applied AI'],
  },
}

export function Hero({ language }: { language: Language }) {
  const text = copy[language]

  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero__content">
        <p className="hero__badge">{text.experience}</p>
        <p className="hero__eyebrow">
          {text.focus.map((line) => <span key={line}>{line}</span>)}
        </p>
        <div id="hero-title">
          <EditorialTitle lines={['Cristhian', 'Nunoncca Kuriaki']} />
        </div>
        <div className="hero__summary">
          <p className="hero__statement">{text.statement}</p>
          <p className="hero__stack">{text.detail}</p>
        </div>
        <div className="hero__actions">
          <a className="hero__button hero__button--primary" href="#proyectos">{text.projects}</a>
          <a className="hero__button" href={cvUrls[language]} target="_blank" rel="noopener noreferrer">{text.cv}</a>
        </div>
      </div>
      <figure className="hero__chalk" aria-hidden="true">
        <img src={chalkAnimal} alt="" />
      </figure>
    </section>
  )
}
