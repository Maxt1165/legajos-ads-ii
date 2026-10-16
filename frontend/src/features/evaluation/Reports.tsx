import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Badge,
  Button,
  ButtonGroup,
  EmptyState,
  Input,
  Notice,
  Panel,
  Select,
} from '../../components/ui'
import {
  createId,
  date,
  downloadReport,
  getEvidence,
  evaluationIssues,
  finalReportIssues,
  latestRecommendation,
  latestValidation,
  number,
  recommendationLabels,
  totalScore,
  verdictLabels,
} from './model'
import type { Report, ReportKind } from './model'
import type { EvaluationProps as Props } from './types'
import { ScoresTable } from './shared'

export function Reports({ teacher, workspace, commit, readOnly = false }: Props) {
  const [configure, setConfigure] = useState(false)
  const [kind, setKind] = useState<ReportKind>('final')
  const [title, setTitle] = useState('Informe de evaluación docente')
  const [includeDetails, setIncludeDetails] = useState(true)
  const [includeValidation, setIncludeValidation] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [attempted, setAttempted] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)
  const reports = workspace.reports
    .filter((report) => report.teacherId === teacher.id)
    .toReversed()
  const selected =
    reports.find((report) => report.id === selectedId) ?? reports[0]
  const recommendation = latestRecommendation(workspace, teacher.id)
  const issues = finalReportIssues(teacher, workspace)
  const finalAllowed = issues.length === 0
  function submit(event: FormEvent) {
    event.preventDefault()
    if (readOnly) return
    setAttempted(true)
    if (!title.trim()) {
      titleRef.current?.focus()
      return
    }
    if (kind === 'final' && !finalAllowed) return
    const report: Report = {
      id: createId('INF'),
      evaluationId: workspace.evaluations?.[teacher.id]?.id,
      teacherId: teacher.id,
      teacherName: teacher.name,
      category: teacher.category,
      department: teacher.department,
      process: teacher.process,
      kind,
      title: title.trim(),
      createdAt: new Date().toISOString(),
      complete:
        teacher.complete && evaluationIssues(teacher, workspace).length === 0,
      warnings: [...issues],
      scores: [...teacher.scores],
      recommendation: recommendation ? { ...recommendation } : null,
      includeDetails,
      includeValidation,
      validations: getEvidence(workspace)
        .filter((e) => e.teacherId === teacher.id)
        .map((item) => {
          const validation = latestValidation(workspace, item.id)
          return {
            title: item.title,
            documentId: item.id,
            versionId: item.file?.id,
            evaluationId: item.evaluationId,
            status: validation
              ? verdictLabels[validation.verdict]
              : 'Pendiente',
            justification:
              validation?.justification ?? 'Sin validación registrada.',
          }
        }),
    }
    commit((current) => ({ ...current, reports: [...current.reports, report] }))
    setSelectedId(report.id)
    setConfigure(false)
    setGenerated(true)
    setDownloaded(false)
    setAttempted(false)
  }
  return (
    <div className="ui-stack">
      {teacher.complete && evaluationIssues(teacher, workspace).length > 0 && (
        <Notice tone="warning">
          La evaluación actual requiere revisión. Los informes ya generados se
          conservan como registros históricos; no acreditan la corrección de los
          datos actuales.
        </Notice>
      )}
      <Panel className="ui-stack" aria-labelledby="report-settings-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">GENERACIÓN DE INFORMES</p>
            <h2 id="report-settings-title">Informe de evaluación</h2>
            <p className="ui-muted">
              Reúne los resultados y la recomendación del comité.
            </p>
          </div>
          <Button
            disabled={readOnly}
            onClick={() => {
              setConfigure(!configure)
              setGenerated(false)
            }}
            aria-expanded={configure}
            aria-controls="report-parameters"
          >
            {configure ? 'Cerrar parámetros' : 'Configurar informe'}
          </Button>
        </div>
        {generated && (
          <Notice tone="success">
            Informe generado. Puedes revisar su contenido y descargarlo.
          </Notice>
        )}
        {configure && (
          <form
            className="ui-stack report-form"
            id="report-parameters"
            noValidate
            onSubmit={submit}
          >
            <div className="two-columns">
              <Select
                label="Tipo de informe"
                value={kind}
                onChange={(e) => {
                  const value = e.target.value as ReportKind
                  setKind(value)
                  setTitle(
                    value === 'final'
                      ? 'Informe de evaluación docente'
                      : 'Resumen de puntajes',
                  )
                }}
              >
                <option value="final">Informe final de evaluación</option>
                <option value="resumen">Resumen de puntajes (borrador)</option>
              </Select>
              <Input
                ref={titleRef}
                label="Título del informe"
                required
                value={title}
                maxLength={140}
                onChange={(e) => setTitle(e.target.value)}
                error={
                  attempted && !title.trim()
                    ? 'Escribe un título para el informe.'
                    : undefined
                }
              />
            </div>
            <fieldset className="checkbox-group">
              <legend>Contenido adicional</legend>
              <label>
                <input
                  type="checkbox"
                  checked={includeDetails}
                  onChange={(e) => setIncludeDetails(e.target.checked)}
                />{' '}
                Desglose de los once rubros
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={includeValidation}
                  onChange={(e) => setIncludeValidation(e.target.checked)}
                />{' '}
                Estado y justificación de la revisión documental
              </label>
            </fieldset>
            {kind === 'final' && !finalAllowed && (
              <Notice tone="warning">
                {issues.join(' ')} Puedes generar un resumen de puntajes como
                borrador.
              </Notice>
            )}
            <p className="ui-field__hint">
              El informe conserva los datos del momento de generación. Las
              modificaciones posteriores no cambian ese registro.
            </p>
            <ButtonGroup label="Acciones del informe">
              <Button
                type="submit"
                disabled={kind === 'final' && !finalAllowed}
              >
                Generar informe
              </Button>
              <Button variant="secondary" onClick={() => setConfigure(false)}>
                Cancelar
              </Button>
            </ButtonGroup>
          </form>
        )}
      </Panel>
      {reports.length ? (
        <div className="report-layout">
          <Panel className="ui-stack" aria-labelledby="reports-list-title">
            <h3 id="reports-list-title">Informes generados</h3>
            {reports.map((report) => (
              <button
                className={`document-option ${report.id === selected?.id ? 'is-selected' : ''}`}
                type="button"
                key={report.id}
                aria-pressed={report.id === selected?.id}
                onClick={() => {
                  setSelectedId(report.id)
                  setDownloaded(false)
                }}
              >
                <Badge tone={report.kind === 'final' ? 'info' : 'warning'}>
                  {report.kind === 'final' ? 'Informe final' : 'Borrador'}
                </Badge>
                <strong>{report.title}</strong>
                <span className="ui-field__hint">{date(report.createdAt)}</span>
              </button>
            ))}
          </Panel>
          {selected && (
            <Panel className="ui-stack" aria-labelledby="report-preview-title">
              <div className="section-heading">
                <h3 id="report-preview-title">Vista del informe</h3>
                <Button
                  variant="secondary"
                  onClick={() => {
                    downloadReport(selected)
                    setDownloaded(true)
                  }}
                >
                  Descargar HTML
                </Button>
              </div>
              {downloaded && (
                <Notice tone="success">
                  Descarga del informe iniciada. Abre el HTML para consultarlo o
                  imprimirlo.
                </Notice>
              )}
              <ReportPreview report={selected} />
            </Panel>
          )}
        </div>
      ) : (
        <EmptyState title="Aún no hay informes para este docente">
          <p>
            Abre los parámetros para generar un informe o un resumen de
            puntajes.
          </p>
        </EmptyState>
      )}
    </div>
  )
}

function ReportPreview({ report }: { report: Report }) {
  return (
    <article className="report-preview ui-stack">
      <p className="eyebrow">LEGAJOS / UNP</p>
      <h2>{report.title}</h2>
      <p className="ui-muted">
        {report.kind === 'final'
          ? 'Informe final de evaluación'
          : 'Resumen de puntajes · borrador'}
        <br />
        {date(report.createdAt)}
      </p>
      {Boolean(report.warnings?.length) && (
        <Notice tone="warning">{report.warnings?.join(' ')}</Notice>
      )}
      <div>
        <h3>{report.teacherName}</h3>
        <p>
          {report.category} · {report.department}
        </p>
        <p>{report.process}</p>
      </div>
      <p>
        Puntaje {report.complete ? 'final' : 'provisional'}:{' '}
        <strong>{number(totalScore(report.scores))} / 100</strong>
      </p>
      {report.includeDetails && <ScoresTable scores={report.scores} />}
      <div>
        <h3>Recomendación</h3>
        <p className="preserve-lines">
          {report.recommendation
            ? `${recommendationLabels[report.recommendation.kind]}\n${report.recommendation.reason}`
            : 'Pendiente de emisión. Este resumen no sustituye al informe final.'}
        </p>
      </div>
      {report.includeValidation && (
        <div className="ui-stack">
          <h3>Revisión documental</h3>
          {report.validations.map((item, i) => (
            <div key={i}>
              <strong>
                {item.title} · {item.status}
              </strong>
              <p className="preserve-lines">{item.justification}</p>
            </div>
          ))}
        </div>
      )}
      <p className="ui-field__hint">
        La recomendación no sustituye la aprobación de los órganos competentes ni acredita suscripción del acta.
      </p>
    </article>
  )
}
