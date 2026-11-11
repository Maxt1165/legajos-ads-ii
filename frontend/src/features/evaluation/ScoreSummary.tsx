import { Badge } from '../../components/ui'
import type { Teacher, Workspace } from './model'
import { evaluationIssues, number, totalScore } from './model'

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

