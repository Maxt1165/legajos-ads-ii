import { useState } from 'react'
import { Badge, Button, EmptyState, Notice, Panel } from '../../components/ui'
import { date, downloadReport, getEvidence, latestRecommendation, latestValidation, number, recommendationLabels, rubric, studentEvaluationItems, teachers, totalScore, verdictLabels } from '../evaluation/model'
import type { Workspace } from '../evaluation/model'
import type { Account } from './model'
import { ScoresTable } from '../evaluation/shared'
import { href } from '../../app/navigation'
import type { Gradebook } from '../records/gradingModel'
import type { evaluationDetails } from '../../app/evaluationRelations'

export function ResultsConsultation({ actor, workspace, scores, gradebook, details }: { actor: Account; workspace: Workspace; scores: Record<string, number[]>; gradebook?: Gradebook; details?: (rubric: number) => ReturnType<typeof evaluationDetails> }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(0)
  const [downloaded, setDownloaded] = useState(false)
  const teacher = teachers.find(t => t.id === actor.teacherId)
  if (!actor.active || !actor.roles.includes('Docente')) return <Notice tone="warning">No tienes permiso para consultar esta evaluación.</Notice>
  if (!teacher) return <EmptyState title="Sin legajo vinculado">Solicita a administración que vincule tu cuenta con tu registro docente.</EmptyState>
  const complete = workspace.evaluations?.[teacher.id]?.complete ?? teacher.complete
  if (!complete || !workspace.publications?.[teacher.id]) return <EmptyState title={complete ? 'Resultados pendientes de publicación' : 'Tu evaluación está en curso'}>
    <p>Los resultados aparecerán cuando la comisión concluya y publique la evaluación.</p>
    <a href={href('estado')}>Consultar seguimiento de mi legajo</a>
  </EmptyState>
  const currentScores = scores[teacher.id] ?? teacher.scores
  const total = totalScore(currentScores)
  const recommendation = latestRecommendation(workspace, teacher.id)
  const report = workspace.reports.findLast(r => r.teacherId === teacher.id && r.kind === 'final' && (!r.evaluationId || r.evaluationId === workspace.evaluations?.[teacher.id]?.id))
  const detail = details?.(selected)
  const adjustments = detail?.adjustments ?? gradebook?.history.filter(row => row.teacherId === teacher.id && row.rubric === selected) ?? []
  const docs = detail?.documents ?? getEvidence(workspace).filter(item => item.teacherId === teacher.id && item.rubricIndex === selected)
  return <div className="ui-stack page-sections">
    <Panel glass className="ui-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">EVALUACIÓN PUBLICADA</p>
          <h2>{teacher.name}
          </h2>
          <p className="ui-muted">Facultad de {teacher.faculty} · Departamento de {teacher.department} · {teacher.category}
          </p>
        </div>
        <Badge tone={total >= 55 ? 'success' : 'warning'}>{total >= 55 ? 'Cumple el mínimo' : 'No alcanza el mínimo'}
        </Badge>
      </div>
      <p className="score-value">{number(total)}
        <span>/ 100</span>
      </p>
      <p className="ui-muted">Mínimo reglamentario: 55, sin redondeo. Publicación: {date(workspace.publications[teacher.id])}.</p>
      <Notice>El puntaje y la recomendación del comité se elevan a los órganos competentes para su resolución.</Notice>
    </Panel>
    {recommendation && <Panel className="ui-stack">
      <h2>Recomendación del comité</h2>
      <Badge tone="info">{recommendationLabels[recommendation.kind]}
      </Badge>
      <p>{recommendation.reason}
      </p>
      <p className="ui-field__hint">Registrada el {date(recommendation.createdAt)}
      </p>
    </Panel>}
    <Panel className="ui-stack">
      <div className="section-heading">
        <h2>Puntajes por rubro</h2>{report && <Button variant="secondary" onClick={() => { downloadReport(report); setDownloaded(true) }}>Descargar mi informe</Button>}
      </div>{downloaded && <Notice tone="success">Descarga del informe iniciada.</Notice>}
      <ScoresTable scores={currentScores} />
      <Button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="consultation-details">{open ? 'Ocultar detalle' : 'Consultar evaluación y detalle'}
      </Button>
    </Panel>
    {open && <Panel id="consultation-details" className="ui-stack">
      <h2>Detalle de la evaluación</h2>
      <div className="task-tabs" role="group" aria-label="Rubros de evaluación">{rubric.map(([label], i) => <Button key={label} variant={selected === i ? 'primary' : 'ghost'} aria-pressed={selected === i} onClick={() => setSelected(i)}>{i + 1}. {label}
      </Button>)}
      </div>
      <h3>{rubric[selected][0]} · {number(currentScores[selected])} / {rubric[selected][1]}
      </h3>{detail && detail.valuations.length > 0 && <ul>{detail.valuations.map(valuation => <li key={valuation.meritId}>{valuation.merit.description} · {valuation.criterion.name}: <strong>{number(valuation.calculatedPoints ?? 0)}</strong></li>)}</ul>}{!detail?.valuations.length && teacher.id === 'D-001' && !scores[teacher.id] && <ul>{studentEvaluationItems[selected].map(item => <li key={item.label}>{item.label}: <strong>{number(item.points)}
      </strong>
      </li>)}
      </ul>}{selected === 4 && (['clase', 'entrevista'] as const).map(kind => {
        const exam = gradebook?.exams[`${teacher.id}-${kind}`]; return exam ? <div key={kind}>
          <strong>{kind === 'clase' ? 'Clase magistral' : 'Entrevista'} · {number(totalScore(exam.values))} puntos</strong>
          <p>{exam.date} · {exam.observations}
          </p>
        </div> : null
      })}{adjustments.length > 0 && <section className="ui-stack" aria-labelledby="result-adjustments-title">
        <h3 id="result-adjustments-title">Historial de ajustes</h3>
        {adjustments.map(h => <div className="record-note" key={h.id}>
          <strong>de {number(h.before)} a {number(h.after)} puntos</strong>
          <p>{h.reason}</p><p className="ui-muted">{date(h.date)}</p>
        </div>)}
      </section>}{docs.map(item => {
        const validation = latestValidation(workspace, item.id); return <details key={item.id}>
          <summary>{item.title} · {validation ? verdictLabels[validation.verdict] : 'Pendiente'}
          </summary>
          <p className="ui-muted">Versión disponible: {item.version ?? 1}</p>
          <p>{item.detail}
          </p>
          <p>{validation?.justification}
          </p>{item.content && <a className="ui-button ui-button--secondary" href={item.content} download={item.fileName ?? `${item.title}.pdf`}>Descargar evidencia</a>}
        </details>
      })}{!docs.length && <p className="ui-muted">{selected === 4 ? 'La clase magistral y entrevista fueron registradas por la comisión.' : 'Puntaje registrado por la comisión en este rubro.'}
      </p>}
    </Panel>}
  </div>
}
