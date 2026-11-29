import type { Language } from '../../App'

type Note = {
  slug: string
  project: string
  readTime: Record<Language, string>
  title: Record<Language, string>
  summary: Record<Language, string>
}

export const notes: Note[] = [
  {
    slug: 'dashboards-5s-a-01s',
    project: 'Functional Neuro Lab',
    readTime: { es: '4 min', en: '4 min' },
    title: {
      es: 'De 5 s a 0,1 s: dejar de calcular en cada petición',
      en: 'From 5s to 0.1s: stop computing on every request',
    },
    summary: {
      es: 'Por qué los dashboards tardaban 5 segundos y cómo un ETL nocturno con tablas de agregación los dejó en 0,1 s.',
      en: 'Why the dashboards took 5 seconds and how a nightly ETL with aggregation tables brought them down to 0.1s.',
    },
  },
]

export const noteHref = (slug: string) => `#notas/${slug}`
