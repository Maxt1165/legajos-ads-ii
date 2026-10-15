import type { EvaluationProps as Props } from './types'
import { useState } from 'react'
import {
  Badge,
  Button,
  ButtonGroup,
  EmptyState,
  Notice,
  Panel,
} from '../../components/ui'
import {
  date,
  allEvidence,
  evaluationIssues,
  finalReportIssues,
  latestRecommendation,
  latestValidation,
  number,
  recommendationLabels,
  rubric,
  studentEvaluationItems,
  verdictLabels,
} from './model'
import { ScoreSummary, ScoresTable } from './shared'
import { verdictTone } from './presentation'

export function EvaluationResults({
  teacher,
  workspace,
}: Omit<Props, 'commit'>) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<number | null>(null)
  const recommendation = latestRecommendation(workspace, teacher.id)
  const issues = evaluationIssues(teacher, workspace)
  const recommendationCurrent =
    Boolean(recommendation) &&
    finalReportIssues(teacher, workspace).length === 0
  return (
    <div className="ui-stack">
      {teacher.complete && issues.length > 0 && (
        <Notice tone="warning">
          {issues.join(' ')} Los registros previos se conservan para consulta.
        </Notice>
      )}
      <Panel className="ui-stack" aria-labelledby="own-record-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MI LEGAJO / PROCESO 2026</p>
            <h2 id="own-record-title">Tu evaluación, en detalle</h2>
            <p className="ui-muted">
              Consulta los resultados y las calificaciones de tu legajo.
            </p>
          </div>
          <Badge tone="info">Consulta personal</Badge>
        </div>
        <ScoreSummary teacher={teacher} workspace={workspace} />
        <ButtonGroup label="Consulta de evaluación">
          <Button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="evaluation-details"
          >
            {open
              ? 'Ocultar detalle de evaluación'
              : 'Abrir detalle de evaluación'}
          </Button>
        </ButtonGroup>
      </Panel>
      {open && (
        <div id="evaluation-details" className="ui-stack">
          <Panel className="ui-stack" aria-labelledby="rubrics-title">
            <div className="section-heading">
              <h2 id="rubrics-title">Puntajes por rubro</h2>
              <Badge>11 rubros</Badge>
            </div>
            <ScoresTable scores={teacher.scores} />
            <p className="ui-field__hint">
              Los puntajes se muestran sin redondear para alcanzar el mínimo de
              55. Cumplirlo no equivale a una resolución de ratificación o
              promoción.
            </p>
          </Panel>
          <Panel className="ui-stack" aria-labelledby="items-title">
            <h2 id="items-title">Calificaciones y evidencias</h2>
            <p className="ui-muted">
              Selecciona un rubro para consultar sus componentes y documentos asociados.
            </p>
            <div className="rubric-details">
              {rubric.map(([label, max], i) => {
                const documents = allEvidence(workspace).filter(
                  (item) =>
                    item.teacherId === teacher.id && item.rubricIndex === i,
                )
                return (
                  <div className="rubric-detail" key={label}>
                    <button
                      type="button"
                      className="rubric-toggle"
                      aria-expanded={expanded === i}
                      aria-controls={`rubric-${i}`}
                      onClick={() => setExpanded(expanded === i ? null : i)}
                    >
                      <span>
                        {i + 1}. {label}
                      </span>
                      <span>
                        {number(teacher.scores[i])} / {max}{' '}
                        <span aria-hidden="true">
                          {expanded === i ? '−' : '+'}
                        </span>
                      </span>
                    </button>
                    {expanded === i && (
                      <div
                        id={`rubric-${i}`}
                        className="rubric-content ui-stack"
                      >
                        <dl className="check-list">
                          {studentEvaluationItems[i].map((item) => (
                            <div key={item.label}>
                              <dt>{item.label}</dt>
                              <dd>{number(item.points)} puntos</dd>
                            </div>
                          ))}
                        </dl>
                        {documents.length
                          ? documents.map((item) => {
                              const validation = latestValidation(
                                workspace,
                                item.id,
                              )
                              return (
                                <div className="record-note" key={item.id}>
                                  <strong>{item.title}</strong>
                                  <p>
                                    <Badge
                                      tone={verdictTone(validation?.verdict)}
                                    >
                                      {validation
                                        ? verdictLabels[validation.verdict]
                                        : 'Pendiente de validación'}
                                    </Badge>
                                  </p>
                                  <p className="preserve-lines">
                                    {validation?.justification ??
                                      'No hay una validación registrada para este documento.'}
                                  </p>
                                </div>
                              )
                            })
                          : i !== 4 && (
                              <p className="ui-field__hint">
                                No hay documentos asociados a este rubro.
                              </p>
                            )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </Panel>
          <Panel
            className="ui-stack"
            aria-labelledby="result-recommendation-title"
          >
            <h2 id="result-recommendation-title">Recomendación del comité</h2>
            {recommendation ? (
              <>
                <Badge tone={recommendationCurrent ? 'info' : 'warning'}>
                  {!recommendationCurrent ? 'Registro previo · ' : ''}
                  {recommendationLabels[recommendation.kind]}
                </Badge>
                <p className="preserve-lines">{recommendation.reason}</p>
                <p className="ui-field__hint">
                  {date(recommendation.createdAt)} · Resolución institucional
                  pendiente.
                </p>
              </>
            ) : (
              <EmptyState title="Recomendación pendiente">
                <p>
                  El comité aún no registra su recomendación. Los puntajes están
                  disponibles para consulta.
                </p>
              </EmptyState>
            )}
          </Panel>
        </div>
      )}
    </div>
  )
}
