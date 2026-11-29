import type { CSSProperties } from 'react'

const technologies: Record<string, { color: string; glyph: Glyph }> = {
  Tauri: { color: '#FFC131', glyph: 'tauri' },
  Convex: { color: '#F3A73B', glyph: 'convex' },
  OpenAI: { color: '#10A37F', glyph: 'openai' },
  Python: { color: '#4B8BBE', glyph: 'python' },
  FastAPI: { color: '#009688', glyph: 'fastapi' },
  MongoDB: { color: '#47A248', glyph: 'mongo' },
  Portal: { color: '#7C9CFF', glyph: 'portal' },
  PostgreSQL: { color: '#336791', glyph: 'database' },
  Alembic: { color: '#E8E8E3', glyph: 'migration' },
  'AWS S3': { color: '#FF9900', glyph: 'bucket' },
  Rust: { color: '#DEA584', glyph: 'rust' },
}

type Glyph = keyof typeof glyphs

const glyphs = {
  tauri: <path d="M12 3 4 8v8l8 5 8-5V8l-8-5zm0 3.2 4.8 3v5.6L12 17.8 7.2 14.8V9.2L12 6.2z" />,
  convex: <path d="M5 16c2-6 4-9 7-9s5 3 7 9" fill="none" stroke="currentColor" strokeWidth="1.8" />,
  openai: <path d="M12 4.5a3 3 0 0 1 2.6 1.5 3 3 0 0 1 2.6 4.5 3 3 0 0 1 0 3 3 3 0 0 1-2.6 4.5A3 3 0 0 1 12 19.5a3 3 0 0 1-2.6-1.5 3 3 0 0 1-2.6-4.5 3 3 0 0 1 0-3 3 3 0 0 1 2.6-4.5A3 3 0 0 1 12 4.5z" fill="none" stroke="currentColor" strokeWidth="1.4" />,
  database: <><ellipse cx="12" cy="7" rx="6" ry="2.4" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6 7v10c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4V7" fill="none" stroke="currentColor" strokeWidth="1.5" /></>,
  python: <><circle cx="9" cy="8" r="1" /><circle cx="15" cy="16" r="1" /><path d="M8 4h5.5A2.5 2.5 0 0 1 16 6.5V10H9.5A2.5 2.5 0 0 0 7 12.5V14H5.5A2.5 2.5 0 0 1 3 11.5V6.5A2.5 2.5 0 0 1 5.5 4H8zm8 16H10.5A2.5 2.5 0 0 1 8 17.5V14h6.5a2.5 2.5 0 0 0 2.5-2.5V10h1.5A2.5 2.5 0 0 1 21 12.5v5A2.5 2.5 0 0 1 18.5 20H16z" /></>,
  fastapi: <path d="M13 3 6 13h5l-1 8 8-11h-5l0-7z" />,
  mongo: <path d="M12 3s4 4.2 4 9-2 7.2-2 7.2S12 21 12 21s-2-1.8-2-1.8S8 16 8 12 12 3 12 3z" />,
  portal: <><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="12" cy="12" r="2.2" /></>,
  migration: <path d="M7 4v16M7 8h6a4 4 0 0 1 4 4v8M14 17l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" />,
  bucket: <path d="M5 6h14l-1.6 13H6.6L5 6zm0 0c0 1.3 3.1 2.4 7 2.4S19 7.3 19 6" fill="none" stroke="currentColor" strokeWidth="1.5" />,
  rust: <text x="3" y="16" fontSize="9" fontWeight="700">RS</text>,
}

function Mark({ glyph }: { glyph: Glyph }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {glyphs[glyph]}
    </svg>
  )
}

export function StackIcons({ names, label }: { names: string[]; label: string }) {
  const items = names.filter((name) => technologies[name])

  return (
    <ul
      className={`project-stack${items.length <= 4 ? ' project-stack--fit' : ''}`}
      aria-label={label}
      style={items.length <= 4 ? { '--stack-count': items.length } as CSSProperties : undefined}
    >
      {items.map((name) => (
        <li
          className="project-stack__item"
          key={name}
          style={{ '--tech': technologies[name].color } as CSSProperties}
        >
          <span className="project-stack__icon">
            <Mark glyph={technologies[name].glyph} />
          </span>
          <span className="project-stack__name">{name}</span>
        </li>
      ))}
    </ul>
  )
}
