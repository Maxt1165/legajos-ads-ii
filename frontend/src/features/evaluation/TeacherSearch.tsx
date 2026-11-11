import { useState } from 'react'
import { Badge, Button, EmptyState, Input, Panel, Select } from '../../components/ui'
import { normalizeText } from '../../lib/text'
import type { Teacher } from './model'

export function TeacherSearch({
  selected,
  onSelect,
  options,
}: {
  selected: string
  onSelect: (id: string) => void
  options: Teacher[]
}) {
  const [query, setQuery] = useState('')
  const [faculty, setFaculty] = useState('')
  const matches = options.filter(
    (t) =>
      (!faculty || t.faculty === faculty) &&
      normalizeText(`${t.name} ${t.id} ${t.department}`).includes(
        normalizeText(query.trim()),
      ),
  )
  return (
    <Panel aria-labelledby="search-title" className="teacher-search ui-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">EXPEDIENTES ASIGNADOS</p>
          <h2 id="search-title">Buscar docente</h2>
        </div>
        <Badge>{matches.length} docentes</Badge>
      </div>
      <div className="search-fields">
        <Input
          label="Nombre, código o departamento"
          type="search"
          placeholder="Buscar en los docentes…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          label="Facultad"
          value={faculty}
          onChange={(e) => setFaculty(e.target.value)}
        >
          <option value="">Todas las facultades</option>
          {[...new Set(options.map((t) => t.faculty))].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
      </div>
      {matches.length ? (
        <div className="teacher-results" aria-label="Resultados de búsqueda">
          {matches.map((t) => (
            <button
              type="button"
              key={t.id}
              className={`teacher-option ${selected === t.id ? 'is-selected' : ''}`}
              aria-pressed={selected === t.id}
              onClick={() => onSelect(t.id)}
            >
              <span className="avatar" aria-hidden="true">
                {t.initials}
              </span>
              <span className="teacher-option__text">
                <strong>{t.name}</strong>
                <span>
                  {t.id} · {t.department}
                </span>
              </span>
              <span className="teacher-option__action">
                {selected === t.id ? 'Seleccionado' : 'Seleccionar'}
                
              </span>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState title="No encontramos docentes">
          <p>Prueba otro nombre o cambia la facultad.</p>
          <Button
            variant="ghost"
            onClick={() => {
              setQuery('')
              setFaculty('')
            }}
          >
            Limpiar búsqueda
          </Button>
        </EmptyState>
      )}
    </Panel>
  )
}

