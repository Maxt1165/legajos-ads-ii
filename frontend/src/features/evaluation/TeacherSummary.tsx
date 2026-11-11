import { Badge, Panel } from '../../components/ui'
import type { Teacher, Workspace } from './model'
import { evaluationIssues } from './model'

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
        <span className="ui-muted">Proceso de evaluación</span>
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

