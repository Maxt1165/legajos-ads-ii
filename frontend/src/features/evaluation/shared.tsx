import { useState } from 'react'
import { Badge, Button, EmptyState, Input, Panel, Select } from '../../components/ui'
import { evaluationIssues, number, rubric, teachers, totalScore } from './model'
import type { Teacher, Workspace } from './model'

export function TeacherSearch({
  selected,
  onSelect,
  options = teachers,
}: {
  selected: string
  onSelect: (id: string) => void
  options?: Teacher[]
}) {
  const [query, setQuery] = useState('')
  const [faculty, setFaculty] = useState('')
  const normalize = (s: string) =>
    s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
  const matches = options.filter(
    (t) =>
      (!faculty || t.faculty === faculty) &&
      normalize(`${t.name} ${t.id} ${t.department}`).includes(
        normalize(query.trim()),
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
                <span aria-hidden="true"> →</span>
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

export function TeacherSummary({
  teacher,
  workspace,
}: {
  teacher: Teacher
  workspace: Workspace
}) {
  const inconsistent =
    teacher.complete && evaluationIssues(teacher, workspace).length > 0
  return (
    <Panel glass className="teacher-summary" aria-labelledby="teacher-title">
      <div className="ui-inline">
        <span className="avatar avatar--large" aria-hidden="true">
          {teacher.initials}
        </span>
        <div>
          <p className="eyebrow">LEGAJO {teacher.id}</p>
          <h2 id="teacher-title">{teacher.name}</h2>
          <p className="ui-muted">
            Facultad de {teacher.faculty} · Departamento de {teacher.department} · {teacher.category}
          </p>
        </div>
      </div>
      <div className="summary-meta">
        <span className="ui-muted">Proceso 2026</span>
        <strong>{teacher.process}</strong>
        <Badge tone={teacher.complete && !inconsistent ? 'success' : 'warning'}>
          {inconsistent
            ? 'Evaluación por revisar'
            : teacher.complete
              ? 'Evaluación finalizada'
              : 'Evaluación en curso'}
        </Badge>
      </div>
    </Panel>
  )
}

export function ScoreSummary({
  teacher,
  workspace,
}: {
  teacher: Teacher
  workspace: Workspace
}) {
  const total = totalScore(teacher.scores)
  const inconsistent =
    teacher.complete && evaluationIssues(teacher, workspace).length > 0
  return (
    <div className="score-summary">
      <div>
        <p className="eyebrow">
          PUNTAJE{' '}
          {inconsistent
            ? 'REGISTRADO'
            : teacher.complete
              ? 'FINAL'
              : 'PROVISIONAL'}
        </p>
        <p className="score-value">
          {number(total)}
          <span> / 100</span>
        </p>
      </div>
      <div>
        <Badge
          tone={
            !teacher.complete || inconsistent
              ? 'warning'
              : total >= 55
                ? 'success'
                : 'danger'
          }
        >
          {inconsistent
            ? 'Revisar antecedentes'
            : !teacher.complete
              ? 'Evaluación en curso'
              : total >= 55
                ? 'Cumple el mínimo'
                : 'No alcanza el mínimo'}
        </Badge>
        <p className="ui-field__hint">Mínimo: 55 puntos, sin redondeo.</p>
      </div>
    </div>
  )
}

export function ScoresTable({ scores }: { scores: number[] }) {
  return (
    <div
      className="table-scroll"
      tabIndex={0}
      role="region"
      aria-label="Puntajes por rubro, tabla desplazable"
    >
      <table className="data-table">
        <caption>Puntaje por rubro de evaluación</caption>
        <thead>
          <tr>
            <th scope="col">Rubro</th>
            <th scope="col">Obtenido</th>
            <th scope="col">Máximo</th>
          </tr>
        </thead>
        <tbody>
          {rubric.map(([label, max], i) => (
            <tr key={label}>
              <th scope="row">
                <span className="rubric-number">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {label}
              </th>
              <td>{number(scores[i])}</td>
              <td className="ui-muted">{max}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{number(totalScore(scores))}</td>
            <td>100</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
