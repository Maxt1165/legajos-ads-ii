import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Badge,
  Button,
  ButtonGroup,
  EmptyState,
  Notice,
  Panel,
  Select,
  Textarea,
} from '../../components/ui'
import {
  createId,
  date,
  evaluationIssues,
  finalReportIssues,
  latestRecommendation,
  recommendationLabels,
  recommendationAllowed,
} from './model'
import type { RecommendationKind } from './model'
import type { EvaluationProps as Props } from './types'
import { ScoreSummary } from './shared'
import { href } from '../../app/navigation'

export function Recommendations({ teacher, workspace, commit, readOnly = false }: Props) {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<RecommendationKind | ''>('')
  const [reason, setReason] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [saved, setSaved] = useState(false)
  const kindRef = useRef<HTMLSelectElement>(null)
  const reasonRef = useRef<HTMLTextAreaElement>(null)
  const recommendation = latestRecommendation(workspace, teacher.id)
  const issues = evaluationIssues(teacher, workspace)
  const canEmit = !readOnly && issues.length === 0
  const recommendationCurrent =
    Boolean(recommendation) &&
    finalReportIssues(teacher, workspace).length === 0
  function submit(event: FormEvent) {
    event.preventDefault()
    setAttempted(true)
    if (!kind) {
      kindRef.current?.focus()
      return
    }
    if (!reason.trim()) {
      reasonRef.current?.focus()
      return
    }
    if (!canEmit || !recommendationAllowed(teacher, kind)) return
    const recommendation = {
      id: createId('REC'),
      teacherId: teacher.id,
      kind,
      reason: reason.trim(),
      createdAt: new Date().toISOString(),
    }
    commit((current) => ({
      ...current,
      recommendations: [...current.recommendations, recommendation],
    }))
    setOpen(false)
    setSaved(true)
    setAttempted(false)
    setKind('')
    setReason('')
  }
  return (
    <div className="recommendation-layout">
      <Panel className="ui-stack" aria-labelledby="check-title">
        <p className="eyebrow">ESTADO DE LA EVALUACIÓN</p>
        <h2 id="check-title">Estado de la evaluación</h2>
        <ScoreSummary teacher={teacher} workspace={workspace} />
        <dl className="check-list">
          <div>
            <dt>Registro de evaluación</dt>
            <dd>{teacher.complete ? 'Finalizado' : 'En curso'}</dd>
          </div>
          {teacher.evaluatedAt && (
            <div>
              <dt>Cierre de evaluación</dt>
              <dd>{date(teacher.evaluatedAt)}</dd>
            </div>
          )}
          <div>
            <dt>Categoría evaluada</dt>
            <dd>{teacher.category}</dd>
          </div>
          <div>
            <dt>Resultado institucional</dt>
            <dd>Pendiente de resolución</dd>
          </div>
          <div>
            <dt>Condiciones para proponer promoción</dt>
            <dd>
              {teacher.promotionEligible
                ? 'Verificadas'
                : 'No acreditadas'}
            </dd>
          </div>
        </dl>
        <p className="ui-field__hint">
          El puntaje respalda la recomendación. La aprobación y la resolución
          corresponden a los consejos competentes.
        </p>
      </Panel>
      <Panel className="ui-stack" aria-labelledby="recommendation-title">
        <p className="eyebrow">RECOMENDACIÓN</p>
        <h2 id="recommendation-title">Emitir recomendación</h2>
        {saved && (
          <Notice tone="success">
            Recomendación registrada y disponible para el informe de evaluación.
          </Notice>
        )}
        {!canEmit && <Notice tone="warning">{issues.join(' ')} <a href={href('calificacion', teacher.id)}>Revisar y concluir evaluación</a></Notice>}
        {recommendation && (
          <div className="record-note">
            <Badge tone={recommendationCurrent ? 'info' : 'warning'}>
              {recommendationCurrent
                ? 'Última recomendación'
                : 'Registro previo · requiere revisión'}
            </Badge>
            <h3>{recommendationLabels[recommendation.kind]}</h3>
            <p className="preserve-lines">{recommendation.reason}</p>
            <p className="ui-field__hint">
              Comité evaluador · {date(recommendation.createdAt)}
            </p>
          </div>
        )}
        {!open ? (
          <>
            {!recommendation && (
              <EmptyState title="Aún no hay una recomendación">
                <p>
                  Verifica el resultado de la evaluación y registra el
                  fundamento del comité.
                </p>
              </EmptyState>
            )}
            <Button
              disabled={!canEmit}
              onClick={() => {
                setOpen(true)
                setSaved(false)
              }}
            >
              {recommendation
                ? 'Registrar nueva recomendación'
                : 'Abrir formulario de recomendación'}
            </Button>
          </>
        ) : (
          <form className="ui-stack" noValidate onSubmit={submit}>
            <Select
              ref={kindRef}
              label="Recomendación"
              required
              value={kind}
              onChange={(e) => setKind(e.target.value as RecommendationKind)}
              error={
                attempted && !kind ? 'Selecciona una recomendación.' : undefined
              }
            >
              <option value="">Seleccionar recomendación</option>
              <option
                value="ratificar"
                disabled={!recommendationAllowed(teacher, 'ratificar')}
              >
                Ratificar
              </option>
              <option value="no-ratificar">No ratificar</option>
              <option
                value="proponer-promocion"
                disabled={!recommendationAllowed(teacher, 'proponer-promocion')}
              >
                Ratificar y proponer promoción
              </option>
            </Select>
            <Textarea
              ref={reasonRef}
              label="Fundamento"
              hint="Explica la recomendación a partir de los resultados y requisitos verificados."
              required
              maxLength={3000}
              value={reason}
              placeholder="De acuerdo con la evaluación del legajo…"
              onChange={(e) => setReason(e.target.value)}
              error={
                attempted && !reason.trim()
                  ? 'Escribe el fundamento de la recomendación.'
                  : undefined
              }
            />
            <ButtonGroup label="Acciones de recomendación">
              <Button type="submit">Emitir recomendación</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setOpen(false)
                  setAttempted(false)
                }}
              >
                Cancelar
              </Button>
            </ButtonGroup>
          </form>
        )}
      </Panel>
      {recommendation && <a className="ui-button ui-button--secondary action-link" href={href('informes', teacher.id)}>Continuar con el informe →</a>}
    </div>
  )
}
