import type { Language, PageId } from '../../App'
import { cvUrls } from '../../cv'
import { noteHref } from '../Notes/noteData'
import { StackIcons } from '../StackIcons/StackIcons'
import michiTeachPreview from '../../assets/previews/project-michi-teach.png'
import incloudyPreview from '../../assets/previews/project-incloudy.webp'
import projectWallpaper from '../../assets/project-wallpaper.jpg'
import './PageTemplate.css'

type ContentPage = Exclude<PageId, 'inicio' | 'notas'>

type Contact = {
  title: string
  label: string
  href: string
  icon: 'mail' | 'linkedin' | 'github' | 'cv'
}

type ProjectCopy = {
  tag: string
  problem: string
  decision: string
  result: string
  flow: string[]
}

type Project = {
  title: string
  award?: boolean
  ownSteps: number[]
  stack: string[]
  image?: string
  portrait?: boolean
  url?: string
  webUrl?: string
  videoUrl?: string
  noteSlug?: string
  copy: Record<Language, ProjectCopy>
}

const pages: Record<Language, Record<ContentPage, { title: string; description: string }>> = {
  es: {
    proyectos: {
      title: 'Proyectos',
      description: 'Sistemas backend en producción y prototipos con IA. En cada uno: el problema, lo que hice y lo que cambió. En el diagrama, en naranja, mi parte.',
    },
    'sobre-mi': { title: 'Sobre mí', description: '' },
    contacto: {
      title: 'Hablemos',
      description: 'Busco mi siguiente rol como Software Engineer backend con IA aplicada, remoto o híbrido desde Arequipa. Escríbeme por correo o LinkedIn.',
    },
  },
  en: {
    proyectos: {
      title: 'Projects',
      description: 'Backend systems in production and AI prototypes. For each one: the problem, what I did and what changed. In the diagram, my part is in orange.',
    },
    'sobre-mi': { title: 'About me', description: '' },
    contacto: {
      title: "Let's talk",
      description: 'I am looking for my next role as a backend Software Engineer with applied AI, remote or hybrid from Arequipa, Peru. Reach me by email or LinkedIn.',
    },
  },
}

const caseLabels: Record<Language, { problem: string; decision: string; result: string; flow: string }> = {
  es: { problem: 'Problema', decision: 'Qué hice', result: 'Resultado', flow: 'Arquitectura' },
  en: { problem: 'Problem', decision: 'What I did', result: 'Result', flow: 'Architecture' },
}

const projects: Project[] = [
  {
    title: 'NEX.IA',
    ownSteps: [1, 2, 4],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Alembic'],
    copy: {
      es: {
        tag: 'Trabajo · JMR Consulting Association · 2026',
        problem: 'Un ERP multiempresa para pymes peruanas necesitaba cargar el año contable completo de un cliente real desde los Excel de SUNAT, sin dejar datos a medias.',
        decision: 'Plantilla Excel validada entera en dry-run, con errores por hoja y fila, y carga transaccional idempotente con FastAPI, SQLAlchemy 2 y PostgreSQL. Migraciones Alembic para 34 tablas con PK, FK e índices.',
        result: 'Año contable de un cliente real cargado y libros PLE de SUNAT (5.1, 5.3, 6.1, 8.1 y 14.1) aprobados por el validador al primer intento.',
        flow: ['Excel SUNAT', 'Validación dry-run', 'Carga idempotente', 'PostgreSQL', 'Libros PLE'],
      },
      en: {
        tag: 'Work · JMR Consulting Association · 2026',
        problem: 'A multi-company ERP for Peruvian small businesses needed to load a real client’s full fiscal year from SUNAT Excel files without leaving records half-written.',
        decision: 'A fully validated Excel template in dry-run, with per-sheet and per-row errors, and an idempotent transactional load with FastAPI, SQLAlchemy 2 and PostgreSQL. Alembic migrations for 34 tables with PKs, FKs and indexes.',
        result: 'A real client’s fiscal year loaded and SUNAT PLE books (5.1, 5.3, 6.1, 8.1 and 14.1) approved by the validator on the first attempt.',
        flow: ['SUNAT Excel', 'Dry-run validation', 'Idempotent load', 'PostgreSQL', 'PLE books'],
      },
    },
  },
  {
    title: 'Functional Neuro Lab',
    ownSteps: [1, 2, 3],
    noteSlug: 'dashboards-5s-a-01s',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'AWS S3'],
    copy: {
      es: {
        tag: 'Prácticas · Ruiz Santamaría & Asociados · 2026',
        problem: 'Una plataforma en producción para analizar el estrés laboral tardaba 5 s en cargar sus dashboards de métricas diarias y semanales: cada petición recalculaba todo con varios JOIN.',
        decision: 'Saqué el cálculo de la petición: tablas de agregación diaria y semanal que procesa un ETL nocturno, servidas por endpoints FastAPI sobre PostgreSQL.',
        result: 'Los dashboards pasaron de 5 s a 0,1 s de carga (98 % menos).',
        flow: ['PostgreSQL', 'ETL nocturno', 'Tablas de agregación', 'API FastAPI', 'Dashboard'],
      },
      en: {
        tag: 'Internship · Ruiz Santamaría & Asociados · 2026',
        problem: 'A production platform for workplace-stress analysis took 5s to load its daily and weekly metric dashboards: every request recomputed everything with multi-JOIN queries.',
        decision: 'I moved the computation out of the request: daily and weekly aggregation tables processed by a nightly ETL, served by FastAPI endpoints over PostgreSQL.',
        result: 'Dashboards went from 5s to 0.1s load time (98% less).',
        flow: ['PostgreSQL', 'Nightly ETL', 'Aggregation tables', 'FastAPI API', 'Dashboard'],
      },
    },
  },
  {
    title: 'incloudy',
    ownSteps: [1, 2, 3, 4],
    stack: ['Python', 'FastAPI', 'MongoDB', 'Portal'],
    image: incloudyPreview,
    url: 'https://github.com/realtime-hackaton-2026/incloudy',
    videoUrl: 'https://lnkd.in/p/dgagjf4A',
    copy: {
      es: {
        tag: 'Realtime Hackathon 2026 · equipo',
        problem: 'El seguimiento de un estudiante con necesidades educativas especiales se reparte entre docentes, especialistas y familias en notas y correos sueltos: el equipo pierde contexto y no sabe qué se decidió ni quién debe actuar.',
        decision: 'Desarrollé el backend con FastAPI y MongoDB: API REST con JWT y bcrypt, credenciales de Portal con alcance mínimo por caso y webhooks firmados con HMAC-SHA256 que replican los eventos en MongoDB para auditoría.',
        result: 'Salas privadas por caso para hasta cinco profesionales, con presencia, indicador de escritura y mensajes en tiempo real, y resúmenes pedagógicos con Gemini. Demo pública desplegada.',
        flow: ['Cliente React', 'API FastAPI + JWT', 'Credenciales Portal', 'Webhooks HMAC', 'MongoDB'],
      },
      en: {
        tag: 'Realtime Hackathon 2026 · team',
        problem: 'Support for a student with special educational needs is split across teachers, specialists and families in scattered notes and emails: the team loses context and nobody knows what was decided or who acts next.',
        decision: 'I built the backend with FastAPI and MongoDB: a REST API with JWT and bcrypt, least-privilege Portal credentials per case, and HMAC-SHA256 signed webhooks that replicate events into MongoDB for auditing.',
        result: 'Private rooms per case for up to five professionals, with real-time presence, typing indicators and messages, plus pedagogical summaries with Gemini. Public demo deployed.',
        flow: ['React client', 'FastAPI API + JWT', 'Portal credentials', 'HMAC webhooks', 'MongoDB'],
      },
    },
  },
  {
    title: 'Michi Teach',
    award: true,
    ownSteps: [1, 2],
    stack: ['Rust', 'Tauri', 'Convex', 'OpenAI'],
    image: michiTeachPreview,
    portrait: true,
    url: 'https://github.com/0wex/michi-teach/tree/main',
    webUrl: 'https://michi-teach.vercel.app/',
    videoUrl: 'https://drive.google.com/file/d/1N2gov0zZvOnSMF8gFQEFwvMGepVbefzL/view?usp=drive_link',
    copy: {
      es: {
        tag: '1.er lugar Perú · 2.º LATAM — The Next Craft Hackathon',
        problem: 'Aprender Blender, DaVinci Resolve o Photoshop obliga a cambiar de ventana y buscar tutoriales que ya no coinciden con la interfaz. Hacía falta un asistente que entienda lo que el usuario ve y le responda sin sacarlo de su flujo.',
        decision: 'Construí el cliente de escritorio en Rust/Tauri y lo conecté al backend Convex del equipo, con tokens de sesión y conversaciones aisladas por cuenta.',
        result: '1.er lugar en Arequipa y Perú, y 2.º en LATAM. La app reconoce la herramienta en pantalla y responde con RAG sobre documentación oficial.',
        flow: ['Pantalla', 'Cliente Rust/Tauri', 'Sesión por cuenta', 'Convex', 'OpenAI + RAG'],
      },
      en: {
        tag: '1st place Peru · 2nd LATAM — The Next Craft Hackathon',
        problem: 'Learning Blender, DaVinci Resolve or Photoshop means switching windows to find tutorials that no longer match the interface. It needed an assistant that understands what the user sees and answers without breaking their flow.',
        decision: 'I built the Rust/Tauri desktop client and connected it to the team’s Convex backend, with session tokens and per-account isolated conversations.',
        result: '1st place in Arequipa and Peru, and 2nd in LATAM. The app recognizes the tool on screen and answers with RAG over official documentation.',
        flow: ['Screen', 'Rust/Tauri client', 'Per-account session', 'Convex', 'OpenAI + RAG'],
      },
    },
  },
]

const contacts: Contact[] = [
  { title: 'Correo', label: 'znkcristh@protonmail.com', href: 'mailto:znkcristh@protonmail.com', icon: 'mail' },
  { title: 'LinkedIn', label: 'Cristhian Nunoncca Kuriaki', href: 'https://www.linkedin.com/in/cristhian-nunoncca-kuriaki/', icon: 'linkedin' },
  { title: 'GitHub', label: '@CristhAXe', href: 'https://github.com/CristhAXe', icon: 'github' },
  { title: 'CV', label: 'PDF', href: '', icon: 'cv' },
]

const contactNotes = {
  es: {
    mail: 'Para oportunidades y propuestas.',
    linkedin: 'Trayectoria y una conversación más formal.',
    github: 'Código, proyectos y cómo trabajo.',
    cv: 'Experiencia, estudios y stack en una página.',
  },
  en: {
    mail: 'For opportunities and proposals.',
    linkedin: 'Background and a more formal conversation.',
    github: 'Code, projects and how I work.',
    cv: 'Experience, studies and stack on one page.',
  },
} as const

function ContactIcon({ icon }: { icon: Contact['icon'] }) {
  if (icon === 'github') {
    return <svg aria-hidden="true"><use href={`${import.meta.env.BASE_URL}icons.svg#github-icon`} /></svg>
  }

  if (icon === 'linkedin') {
    return (
      <svg aria-hidden="true" className="contact-card__brand-icon" viewBox="0 0 24 24">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    )
  }

  if (icon === 'cv') {
    return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6" /></svg>
  }

  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3.5 6.5h17v12h-17zM4 7l8 6 8-6" /></svg>
}

const metric = (text: string) => <strong className="metric">{text}</strong>

const aboutEs = [
  {
    title: 'Cómo trabajo',
    text: 'Backend: APIs REST con autenticación, validación y tests; datos en PostgreSQL y MongoDB con migraciones y cargas que no dejan información a medias; IA aplicada —RAG y agentes— con una persona revisando el resultado. Diseño la solución, uso agentes para acelerar la implementación y reviso cada cambio antes de que llegue a producción.',
  },
  {
    title: 'Stack',
    groups: [
      { label: 'Lenguajes. ', value: 'Python, SQL, JavaScript/TypeScript y Rust.' },
      { label: 'Backend. ', value: 'FastAPI, REST APIs, SQLAlchemy, Alembic y JWT.' },
      { label: 'Datos. ', value: 'PostgreSQL, MongoDB y ETL.' },
      { label: 'Cloud. ', value: 'AWS S3 en producción; Lambda, DynamoDB y Comprehend en el bootcamp. Docker, Docker Compose, GitHub Actions, Railway y Vercel.' },
      { label: 'Testing. ', value: 'Pytest y tests de integración.' },
      { label: 'Agentes. ', value: 'Desarrollo multiagente basado en contexto y skills, con Cursor y Claude Code.' },
      { label: 'Frontend e IA. ', value: 'React, Tailwind CSS, RAG, OpenAI y Gemini.' },
    ],
  },
  {
    title: 'Experiencia',
    roles: [
      {
        title: <><strong>Software Engineer (Backend)</strong> · <strong>JMR Consulting Association</strong> · <strong>NEX.IA</strong></>,
        when: 'Desde septiembre de 2026',
        points: [
          <>NEX.IA es un ERP multiempresa para pymes peruanas.</>,
          <>Onboarding contable idempotente, libros PLE de SUNAT aprobados {metric('al primer intento')} y {metric('34 tablas')} migradas con Alembic: el detalle está en <a href="#proyectos">Proyectos</a>.</>,
          <>Convertí con la contadora y el jefe contable los requisitos contables (R.S. 108-2020) en funcionalidades, y modelé casos borde multiempresa —notas sin factura, diferencia de cambio USD— con tests de integración.</>,
          <>Endurecí el login (validación de entrada CWE-20, límite de bcrypt, rechazo de campos desconocidos) y recorrí {metric('45 pantallas y 455 consultas')} para corregir errores 500 y fallos silenciosos.</>,
          <>Diseñé cada cambio y delegué la implementación a agentes (Claude y Cursor) con la suite de {metric('1.143 tests')} como filtro: {metric('57 PRs integrados en 10 semanas')}, todos revisados por mí antes del merge.</>,
        ],
      },
      {
        title: <><strong>Software Developer Intern</strong> · <strong>Ruiz Santamaría & Asociados</strong> · <strong>Functional Neuro Lab</strong></>,
        when: 'Marzo de 2026 a septiembre de 2026',
        points: [
          <>Functional Neuro Lab es una plataforma en producción para el análisis del estrés laboral, con dashboards de métricas diarias y semanales.</>,
          <>Endpoints REST con FastAPI y PostgreSQL, integrando la lógica de negocio de la plataforma en producción.</>,
          <>Dashboards de {metric('5 s a 0,1 s (98 %)')} con tablas de agregación y un ETL nocturno: el detalle está en <a href="#proyectos">Proyectos</a>.</>,
          <>Assets de la aplicación publicados en Amazon S3 e integrados desde los servicios y componentes del sistema.</>,
        ],
      },
    ],
  },
  {
    title: 'Estudios',
    points: [
      'Carrera técnica en Desarrollo de Sistemas de Información en ISAM (Instituto Superior Antúnez de Mayolo), 2024–2026, en curso.',
      'Summer Tech Bootcamp — AI Applications, Cloud Computing & Cybersecurity en OPIT (Open Institute of Technology), julio de 2026. Proyecto guiado: AI Guestbook con AWS Lambda, DynamoDB y Comprehend.',
      'Formación complementaria: Claude Code in Action (Anthropic) y AI Skills Fest 2026 (Microsoft).',
      'Certificaciones con examen programado: MongoDB Associate Developer (Python), enero de 2027, y AWS Certified Developer – Associate (DVA-C03), febrero de 2027.',
      'Idiomas: español nativo e inglés B1.',
    ],
  },
  {
    title: 'Hacia dónde voy',
    text: 'Seguir en backend e inteligencia artificial aplicada al producto. Quiero cerrar las certificaciones de AWS y MongoDB y construir entregas que se noten en la operación, no solo en el código.',
  },
]

const aboutEn = [
  {
    title: 'How I work',
    text: 'Backend: REST APIs with authentication, validation and tests; data in PostgreSQL and MongoDB with migrations and loads that never leave records half-written; applied AI —RAG and agents— with a person checking the result. I design the solution, use agents to speed up implementation, and review every change before it reaches production.',
  },
  {
    title: 'Stack',
    groups: [
      { label: 'Languages. ', value: 'Python, SQL, JavaScript/TypeScript and Rust.' },
      { label: 'Backend. ', value: 'FastAPI, REST APIs, SQLAlchemy, Alembic and JWT.' },
      { label: 'Data. ', value: 'PostgreSQL, MongoDB and ETL.' },
      { label: 'Cloud. ', value: 'AWS S3 in production; Lambda, DynamoDB and Comprehend in the bootcamp. Docker, Docker Compose, GitHub Actions, Railway and Vercel.' },
      { label: 'Testing. ', value: 'Pytest and integration tests.' },
      { label: 'Agents. ', value: 'Context-based multi-agent development and skills, with Cursor and Claude Code.' },
      { label: 'Frontend & AI. ', value: 'React, Tailwind CSS, RAG, OpenAI and Gemini.' },
    ],
  },
  {
    title: 'Experience',
    roles: [
      {
        title: <><strong>Software Engineer (Backend)</strong> · <strong>JMR Consulting Association</strong> · <strong>NEX.IA</strong></>,
        when: 'Since September 2026',
        points: [
          <>NEX.IA is a multi-company ERP for Peruvian small businesses.</>,
          <>Idempotent accounting onboarding, SUNAT PLE books approved {metric('on the first attempt')} and {metric('34 tables')} migrated with Alembic: details in <a href="#proyectos">Projects</a>.</>,
          <>Turned accounting requirements (R.S. 108-2020) into features with the accountant and the head accountant, and modeled multi-company edge cases —notes without an invoice, USD exchange differences— with integration tests.</>,
          <>Hardened the login (input validation CWE-20, bcrypt limit, rejection of unknown fields) and walked {metric('45 screens and 455 queries')} to fix 500 errors and silent failures.</>,
          <>I designed each change and delegated implementation to agents (Claude and Cursor) with the {metric('1,143-test')} suite as the gate: {metric('57 PRs merged in 10 weeks')}, all reviewed by me before merging.</>,
        ],
      },
      {
        title: <><strong>Software Developer Intern</strong> · <strong>Ruiz Santamaría & Asociados</strong> · <strong>Functional Neuro Lab</strong></>,
        when: 'March 2026 to September 2026',
        points: [
          <>Functional Neuro Lab is a production platform for workplace-stress analysis, with daily and weekly metric dashboards.</>,
          <>REST endpoints with FastAPI and PostgreSQL, wiring the business logic of the platform in production.</>,
          <>Dashboards from {metric('5s to 0.1s (98%)')} with aggregation tables and a nightly ETL: details in <a href="#proyectos">Projects</a>.</>,
          <>Application assets published on Amazon S3 and served from the system services and components.</>,
        ],
      },
    ],
  },
  {
    title: 'Studies',
    points: [
      'Technical degree in Information Systems Development at ISAM (Instituto Superior Antúnez de Mayolo), 2024–2026, in progress.',
      'Summer Tech Bootcamp — AI Applications, Cloud Computing & Cybersecurity at OPIT (Open Institute of Technology), July 2026. Guided project: AI Guestbook with AWS Lambda, DynamoDB and Comprehend.',
      'Further training: Claude Code in Action (Anthropic) and AI Skills Fest 2026 (Microsoft).',
      'Certification exams scheduled: MongoDB Associate Developer (Python), January 2027, and AWS Certified Developer – Associate (DVA-C03), February 2027.',
      'Languages: native Spanish and B1 English.',
    ],
  },
  {
    title: 'Where I am headed',
    text: 'I want to stay in backend and applied AI. I am closing the AWS and MongoDB certifications and building releases that show up in the operation, not only in the code.',
  },
]

function ProjectBand({ project, flip, language }: { project: Project; flip: boolean; language: Language }) {
  const copy = project.copy[language]
  const labels = caseLabels[language]
  const viewRepo = language === 'es' ? 'Ver repositorio' : 'View repository'

  return (
    <article className={`project-band${project.image ? (flip ? ' project-band--flip' : '') : ' project-band--text'}`}>
      <div className="project-band__copy">
        <p className={`project-band__tag${project.award ? ' project-band__tag--award' : ''}`}>{copy.tag}</p>
        <h3>{project.title}</h3>
        <dl className="project-case">
          <div><dt>{labels.problem}</dt><dd>{copy.problem}</dd></div>
          <div><dt>{labels.decision}</dt><dd>{copy.decision}</dd></div>
          <div><dt>{labels.result}</dt><dd>{copy.result}</dd></div>
        </dl>
        <ol className="project-flow" aria-label={`${labels.flow} · ${project.title}`}>
          {copy.flow.map((step, index) => (
            <li className={project.ownSteps.includes(index) ? 'is-own' : undefined} key={step}>{step}</li>
          ))}
        </ol>
        <StackIcons names={project.stack} label={language === 'es' ? `Stack de ${project.title}` : `${project.title} stack`} />
        {(project.url || project.noteSlug) && (
          <div className="project-band__links">
            {project.noteSlug && <a href={noteHref(project.noteSlug)}>{language === 'es' ? 'Leer la nota técnica' : 'Read the technical note'} <span aria-hidden="true">→</span></a>}
            {project.webUrl && <a href={project.webUrl} target="_blank" rel="noreferrer">{language === 'es' ? 'Ver sitio del proyecto' : 'View project site'} <span aria-hidden="true">→</span></a>}
            {project.videoUrl && <a href={project.videoUrl} target="_blank" rel="noreferrer">{language === 'es' ? 'Ver video' : 'Watch video'} <span aria-hidden="true">→</span></a>}
            {project.url && <a href={project.url} target="_blank" rel="noreferrer">{viewRepo} <span aria-hidden="true">→</span></a>}
          </div>
        )}
      </div>
      {project.image && (
        <div className="project-band__stage">
          <figure className={`project-window${project.portrait ? ' project-window--portrait' : ''}`}>
            <div className="project-window__bar" aria-hidden="true">
              <span className="project-window__dots" />
              <span className="project-window__title">{project.title}</span>
            </div>
            <img src={project.image} alt={language === 'es' ? `Vista de ${project.title}` : `Preview of ${project.title}`} />
          </figure>
        </div>
      )}
    </article>
  )
}

type PageTemplateProps = {
  page: ContentPage
  language: Language
}

export function PageTemplate({ page, language }: PageTemplateProps) {
  const content = pages[language][page]

  return (
    <section
      id={page}
      className={`page-template page-template--${page === 'proyectos' ? 'work' : page === 'sobre-mi' ? 'about' : 'contact'}`}
      aria-labelledby={`${page}-title`}
      style={page === 'proyectos' ? { '--project-wallpaper': `url("${projectWallpaper}")` } as React.CSSProperties : undefined}
    >
      <div className="page-template__heading">
        <h2 id={`${page}-title`}>{content.title}</h2>
        {content.description && <p>{content.description}</p>}
      </div>

      {page === 'proyectos' ? (
        <div className="project-bands">
          {projects.map((project, index) => (
            <ProjectBand project={project} flip={index % 2 === 1} language={language} key={project.title} />
          ))}
        </div>
      ) : page === 'sobre-mi' ? (
        <article className="about">
          <p className="about__role">
            {language === 'es'
              ? 'Software Engineer · Backend Python · FastAPI · IA aplicada · Arequipa, Perú — remoto / híbrido'
              : 'Software Engineer · Backend Python · FastAPI · Applied AI · Arequipa, Peru — remote / hybrid'}
          </p>
          <div className="about__actions">
            <a className="about__cv-button" href={cvUrls[language]} target="_blank" rel="noopener noreferrer">
              {language === 'es' ? 'Descargar CV (PDF)' : 'Download CV (PDF)'} <span aria-hidden="true">↓</span>
            </a>
          </div>
          {(language === 'es' ? aboutEs : aboutEn).map((section) => (
            <section key={section.title}>
              <h3>{section.title}</h3>
              {section.text && <p>{section.text}</p>}
              {section.groups?.map((group) => (
                <p key={group.label}>
                  <span className="about__label">{group.label}</span>
                  {group.value}
                </p>
              ))}
              {section.roles?.map((role) => (
                <div className="about__job" key={role.when}>
                  <p className="about__role-line">
                    {role.title}
                    <span className="about__role-when">{role.when}</span>
                  </p>
                  <ul>
                    {role.points.map((point, pointIndex) => (
                      <li key={pointIndex}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
              {section.points && (
                <ul>
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      ) : (
        <div className="page-template__grid contact-grid">
          {contacts.map((contact) => (
            <a
              className="page-card contact-card"
              href={contact.icon === 'cv' ? cvUrls[language] : contact.href}
              target="_blank"
              rel="noreferrer"
              key={contact.icon}
            >
              <ContactIcon icon={contact.icon} />
              <h3>{language === 'en' && contact.icon === 'mail' ? 'Email' : contact.title}</h3>
              <p className="contact-card__note">{contactNotes[language][contact.icon]}</p>
              <p className="contact-card__label">{contact.label}</p>
              <span className="contact-card__arrow">↗</span>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
