import type { Language } from '../../App'
import { noteHref, notes } from './noteData'
import './Notes.css'

export function NotesSection({ language }: { language: Language }) {
  return (
    <section id="notas" className="notes" aria-labelledby="notas-title">
      <div className="notes__heading">
        <h2 id="notas-title">{language === 'es' ? 'Notas técnicas' : 'Technical notes'}</h2>
        <p>
          {language === 'es'
            ? 'Problemas reales de backend contados desde dentro: qué fallaba, qué decidí y qué costó.'
            : 'Real backend problems told from the inside: what was failing, what I decided and what it cost.'}
        </p>
      </div>
      <ul className="notes__list">
        {notes.map((note) => (
          <li key={note.slug}>
            <a className="note-card" href={noteHref(note.slug)}>
              <span className="note-card__meta">{note.project} · {note.readTime[language]}</span>
              <span className="note-card__title">{note.title[language]}</span>
              <span className="note-card__summary">{note.summary[language]}</span>
              <span className="note-card__cta">{language === 'es' ? 'Leer la nota' : 'Read the note'} <span aria-hidden="true">→</span></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* Comparación interactiva solo con CSS: los radios cambian el camino de la petición. */
function RequestPath({ language }: { language: Language }) {
  const es = language === 'es'
  return (
    <figure className="request-path">
      <div className="request-path__toggle" role="radiogroup" aria-label={es ? 'Comparar arquitectura' : 'Compare architecture'}>
        <input type="radio" name="request-path" id="request-before" defaultChecked />
        <label htmlFor="request-before">{es ? 'Antes' : 'Before'}</label>
        <input type="radio" name="request-path" id="request-after" />
        <label htmlFor="request-after">{es ? 'Después' : 'After'}</label>
      </div>

      <ol className="request-path__steps request-path__steps--before">
        <li>Dashboard</li>
        <li>API FastAPI</li>
        <li className="is-hot">{es ? 'PostgreSQL · varios JOIN en cada petición' : 'PostgreSQL · multi-JOIN on every request'}</li>
      </ol>
      <ol className="request-path__steps request-path__steps--after">
        <li>Dashboard</li>
        <li>API FastAPI</li>
        <li className="is-own">{es ? 'Tablas de agregación (ya calculadas)' : 'Aggregation tables (precomputed)'}</li>
      </ol>
      <p className="request-path__offline">
        {es ? 'Fuera de la petición: ETL nocturno → llena las tablas diarias y semanales' : 'Outside the request: nightly ETL → fills the daily and weekly tables'}
      </p>

      <div className="request-path__track" aria-hidden="true"><span className="request-path__dot" /></div>
      <div className="request-path__timing">
        <span className="request-path__bar" />
        <strong className="request-path__time request-path__time--before">5 s</strong>
        <strong className="request-path__time request-path__time--after">{es ? '0,1 s' : '0.1s'}</strong>
      </div>
      <figcaption>
        {es
          ? 'Esquema simplificado: el código es privado. El punto en movimiento representa una petición.'
          : 'Simplified diagram: the code is private. The moving dot represents a request.'}
      </figcaption>
    </figure>
  )
}

function DashboardsNote({ language }: { language: Language }) {
  if (language === 'en') {
    return (
      <>
        <h2>Context</h2>
        <p>Functional Neuro Lab is a production platform for workplace-stress analysis. Its dashboards show daily and weekly metrics. I worked on the backend: REST endpoints with FastAPI over PostgreSQL.</p>
        <h2>The problem</h2>
        <p>Opening a dashboard took <strong>5 seconds</strong>. Every request recomputed the metrics from scratch with multi-JOIN queries. The cost did not depend on the user: it was the price of recomputing everything, every time.</p>
        <RequestPath language={language} />
        <h2>The decision</h2>
        <p>Instead of tuning the query, I questioned whether it had to run inside the request at all. A <strong>nightly ETL</strong> processes the data and fills <strong>daily and weekly aggregation tables</strong>. The FastAPI endpoints read those precomputed tables: the request goes from computing to reading.</p>
        <h2>The trade-off</h2>
        <p>The tables are refreshed once per night, so the dashboard shows aggregates up to the last ETL run. For metrics that are already daily and weekly, that freshness was enough, and in exchange every request got cheap and predictable.</p>
        <h2>Result</h2>
        <p>Dashboard load time went from <strong>5s to 0.1s (98% less)</strong>.</p>
        <h2>What I take away</h2>
        <p>Before optimizing a query, ask whether it needs to run on the request path. Often the fastest query is the one you computed last night.</p>
      </>
    )
  }

  return (
    <>
      <h2>Contexto</h2>
      <p>Functional Neuro Lab es una plataforma en producción para analizar el estrés laboral. Sus dashboards muestran métricas diarias y semanales. Yo trabajaba en el backend: endpoints REST con FastAPI sobre PostgreSQL.</p>
      <h2>El problema</h2>
      <p>Abrir un dashboard tardaba <strong>5 segundos</strong>. Cada petición recalculaba las métricas desde cero con consultas de varios JOIN. El coste no dependía del usuario: era el precio de recalcularlo todo, cada vez.</p>
      <RequestPath language={language} />
      <h2>La decisión</h2>
      <p>En lugar de afinar la consulta, me pregunté si tenía que ejecutarse dentro de la petición. Un <strong>ETL nocturno</strong> procesa los datos y llena <strong>tablas de agregación diaria y semanal</strong>. Los endpoints FastAPI leen esas tablas ya calculadas: la petición pasa de calcular a leer.</p>
      <h2>El trade-off</h2>
      <p>Las tablas se actualizan una vez por noche, así que el dashboard muestra agregados hasta el último proceso del ETL. Para métricas que ya son diarias y semanales, esa frescura era suficiente, y a cambio cada petición se volvió barata y predecible.</p>
      <h2>Resultado</h2>
      <p>El tiempo de carga de los dashboards pasó de <strong>5 s a 0,1 s (98 % menos)</strong>.</p>
      <h2>Lo que me llevo</h2>
      <p>Antes de optimizar una consulta, pregúntate si tiene que ejecutarse en la petición. A menudo la consulta más rápida es la que calculaste anoche.</p>
    </>
  )
}

const noteBodies: Record<string, (props: { language: Language }) => React.JSX.Element> = {
  'dashboards-5s-a-01s': DashboardsNote,
}

export function NoteArticle({ slug, language }: { slug: string; language: Language }) {
  const note = notes.find((item) => item.slug === slug)
  const Body = noteBodies[slug]
  const back = <a className="note__back" href="#notas">← {language === 'es' ? 'Todas las notas' : 'All notes'}</a>

  if (!note || !Body) {
    return (
      <article className="note">
        {back}
        <h1>{language === 'es' ? 'Nota no encontrada' : 'Note not found'}</h1>
      </article>
    )
  }

  return (
    <article className="note" aria-labelledby="note-title">
      {back}
      <p className="note__meta">{note.project} · {note.readTime[language]}</p>
      <h1 id="note-title">{note.title[language]}</h1>
      <p className="note__summary">{note.summary[language]}</p>
      <div className="note__body">
        <Body language={language} />
      </div>
      <a className="note__back" href="#proyectos">← {language === 'es' ? 'Volver a los proyectos' : 'Back to projects'}</a>
    </article>
  )
}
