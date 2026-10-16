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
  Textarea,
} from '../../components/ui'
import {
  createId,
  canReviewEvidence,
  date,
  getEvidence,
  latestValidation,
  rubric,
  shortDate,
  verdictLabels,
} from './model'
import type { Evidence, Teacher, Verdict, Workspace } from './model'
import type { EvaluationProps as Props } from './types'
import { verdictTone } from './presentation'
import { demoDeadline } from '../../app/demo'
import { href } from '../../app/navigation'
import { useSession } from '../../auth/context'
import type { Activity } from '../admin/model'

export function DocumentReview({ teacher, workspace, commit, readOnly = false, activity = [] }: Props & { activity?: Activity[] }) {
  const documents = getEvidence(workspace).filter((item) => item.teacherId === teacher.id)
  const [selected, setSelected] = useState(
    documents[1]?.id ?? documents[0]?.id ?? '',
  )
  const [filter, setFilter] = useState('todos')
  const filtered = documents.filter(
    (item) =>
      filter === 'todos' ||
      (latestValidation(workspace, item.id)?.verdict ?? 'pendiente') === filter,
  )
  const pending = documents.filter(
    (item) => !latestValidation(workspace, item.id),
  ).length
  const document = filtered.find((item) => item.id === selected) ?? filtered[0]
  return (
    <div className="ui-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">REVISIÓN DOCUMENTAL</p>
          <h2>Documentación del legajo</h2>
        </div>
        <Badge tone={pending ? 'warning' : 'success'}>
          {pending}{' '}
          {pending === 1 ? 'pendiente de revisión' : 'pendientes de revisión'}
        </Badge>
      </div>
      <div className="review-layout">
        <Panel
          className="document-list ui-stack"
          aria-labelledby="documents-title"
        >
          <h3 id="documents-title">Documentos del legajo</h3>
          <Select
            label="Estado de validación"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="todos">Todos los documentos</option>
            <option value="pendiente">Pendientes</option>
            <option value="aprobado">Aprobados</option>
            <option value="observado">Observados</option>
            <option value="rechazado">Rechazados</option>
          </Select>
          {filtered.length ? (
            <div className="ui-stack">
              {filtered.map((item) => {
                const validation = latestValidation(workspace, item.id)
                return (
                  <button
                    className={`document-option ${document?.id === item.id ? 'is-selected' : ''}`}
                    type="button"
                    key={item.id}
                    aria-pressed={document?.id === item.id}
                    onClick={() => setSelected(item.id)}
                  >
                    <span className="eyebrow">
                      RUBRO {item.rubricIndex + 1}
                    </span>
                    <strong>{item.title}</strong>
                    <span className="ui-muted">{shortDate(item.issued)}</span>
                    <Badge tone={verdictTone(validation?.verdict)}>
                      {validation
                        ? verdictLabels[validation.verdict]
                        : 'Pendiente'}
                    </Badge>
                  </button>
                )
              })}
            </div>
          ) : (
            <EmptyState title="Sin documentos en este estado">
              <p>Selecciona otro filtro para continuar.</p>
            </EmptyState>
          )}
        </Panel>
        {document ? (
          <div className="ui-stack">
            <DocumentPreview document={document} teacher={teacher} />
            <VerdictForm
              key={`${document.id}-${document.version}`}
              document={document}
              teacher={teacher}
              workspace={workspace}
              commit={commit}
              locked={readOnly}
              activity={activity}
            />
          </div>
        ) : (
          <EmptyState title="No hay un documento seleccionado">
            <p>
              No se puede registrar un veredicto sobre documentos que no
              aparecen en el filtro. Cambia el estado de validación para
              continuar.
            </p>
          </EmptyState>
        )}
      </div>
      <a className="ui-button ui-button--secondary action-link" href={href('calificacion', teacher.id)}>Continuar con la calificación</a>
    </div>
  )
}

function DocumentPreview({
  document,
  teacher,
}: {
  document: Evidence
  teacher: Teacher
}) {
  return (
    <Panel className="ui-stack" aria-labelledby="preview-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">VISTA DEL DOCUMENTO</p>
          <h3 id="preview-title">{document.title}</h3>
        </div>
        <Badge>Versión {document.version ?? 1}</Badge>
      </div>
      <div className="document-preview">
        <div className="document-preview__header">
          <span className="document-seal" aria-hidden="true">
            UNP
          </span>
          <p>
            DOCUMENTACIÓN ACADÉMICA
            <br />
            <strong>{document.issuer}</strong>
          </p>
        </div>
        <p className="eyebrow">{document.description}</p>
        <h3>{teacher.name}</h3>
        <p>{document.detail}</p>
        <div className="document-preview__footer">
          <span>{document.id}</span>
          <span>{shortDate(document.issued)}</span>
        </div>
      </div>
      <p className="ui-field__hint">
        La autenticidad y la pertinencia requieren revisión del comité.
      </p>
      {document.content && <details><summary>Ver archivo adjunto · versión {document.version ?? 1}</summary><object className="file-preview" data={document.content} type={document.content.startsWith('data:image/') ? document.content.split(';')[0].slice(5) : 'application/pdf'} aria-label={`Archivo de ${document.title}`}><p>Descarga el documento para abrirlo.</p></object><a className="ui-button ui-button--secondary" href={document.content} download={document.fileName ?? `${document.title}.${document.content.startsWith('data:image/png') ? 'png' : document.content.startsWith('data:image/jpeg') ? 'jpg' : 'pdf'}`}>Descargar documento</a></details>}
      <dl className="metadata-grid">
        <div><dt>Documento</dt><dd>{document.id}</dd></div>
        <div><dt>Versión disponible</dt><dd>{document.version ?? 1}</dd></div>
        <div>
          <dt>Rubro</dt>
          <dd>
            {document.rubricIndex + 1}. {rubric[document.rubricIndex][0]}
          </dd>
        </div>
        <div>
          <dt>Categoría desde</dt>
          <dd>{shortDate(teacher.since)}</dd>
        </div>
      </dl>
    </Panel>
  )
}

function VerdictForm({
  document,
  teacher,
  workspace,
  commit,
  locked,
  activity,
}: {
  document: Evidence
  teacher: Teacher
  workspace: Workspace
  commit: Props['commit']
  locked: boolean
  activity: Activity[]
}) {
  const { actor } = useSession()
  const previous = latestValidation(workspace, document.id)
  const [verdict, setVerdict] = useState<Verdict | ''>('')
  const [reason, setReason] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [deadline, setDeadline] = useState(demoDeadline)
  const selectRef = useRef<HTMLSelectElement>(null)
  const reasonRef = useRef<HTMLTextAreaElement>(null)
  const readOnly = locked || !canReviewEvidence(teacher)
  function submit(event: FormEvent) {
    event.preventDefault()
    if (readOnly) return
    setAttempted(true)
    if (!verdict) {
      selectRef.current?.focus()
      return
    }
    if (!reason.trim()) {
      reasonRef.current?.focus()
      return
    }
    if (verdict === 'observado' && (!deadline || deadline < new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' }))) return
    const validation = {
      id: createId('VAL'),
      evidenceId: document.id,
      verdict,
      justification: reason.trim(),
      createdAt: new Date().toISOString(),
      evidenceVersion: document.version ?? 1,
      ...(document.file ? { versionId: document.file.id } : {}),
      ...(document.evaluationId ? { evaluationId: document.evaluationId } : {}),
      ...(verdict === 'observado' ? { deadline } : {}),
    }
    try { commit((current) => ({
      ...current,
      validations: [...current.validations, validation],
    })) } catch (cause) { setError((cause as Error).message); return }
    setError('')
    setSaved(true)
    setAttempted(false)
    setVerdict('')
    setReason('')
  }
  return (
    <Panel className="ui-stack" aria-labelledby="verdict-title">
      <div className="section-heading">
        <h3 id="verdict-title">
          {readOnly ? 'Validación del documento' : 'Registrar veredicto'}
        </h3>
        <Badge tone={verdictTone(previous?.verdict)}>
          {previous ? verdictLabels[previous.verdict] : 'Sin validar'}
        </Badge>
      </div>
      {readOnly ? (
        <Notice>
          La revisión está en modo de consulta porque la evaluación concluyó o la convocatoria está cerrada.
        </Notice>
      ) : (
        <form className="ui-stack" noValidate onSubmit={submit}>
          <dl className="metadata-grid">
            <div><dt>Responsable de la revisión</dt><dd>{actor.name}</dd></div>
            <div><dt>Versión en revisión</dt><dd>{document.version ?? 1}</dd></div>
          </dl>
          <Select
            ref={selectRef}
            label="Veredicto"
            required
            value={verdict}
            onChange={(e) => {
              setVerdict(e.target.value as Verdict)
              setSaved(false)
            }}
            error={
              attempted && !verdict ? 'Selecciona un veredicto.' : undefined
            }
          >
            <option value="">Seleccionar veredicto</option>
            {Object.entries(verdictLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <Textarea
            ref={reasonRef}
            label="Justificación"
            hint="Explica la autenticidad y pertinencia revisadas, o la omisión que debe subsanarse."
            required
            maxLength={2000}
            value={reason}
            placeholder="Escribe el fundamento de tu veredicto…"
            onChange={(e) => {
              setReason(e.target.value)
              setSaved(false)
            }}
            error={
              attempted && !reason.trim()
                ? 'Añade una justificación para el veredicto.'
                : undefined
            }
          />
          {verdict === 'observado' && <Input label="Vencimiento comunicado" type="date" required value={deadline} min={new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })} onInput={e => setDeadline(e.currentTarget.value)} error={attempted && (!deadline || deadline < new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })) ? 'Indica una fecha de vencimiento vigente.' : undefined} hint="Indica la fecha de vencimiento comunicada al docente." />}
          <ButtonGroup label="Acciones de validación">
            <Button type="submit">Registrar validación</Button>
            <Button
              variant="ghost"
              onClick={() => {
                setReason('')
                setVerdict('')
                setAttempted(false)
                setSaved(false)
              }}
            >
              Limpiar
            </Button>
          </ButtonGroup>
          {saved && (
            <Notice tone="success">
              Validación registrada. Se actualizó el estado del documento.
            </Notice>
          )}
          {error && <Notice tone="danger">{error}</Notice>}
        </form>
      )}
      {previous && (
        <div className="record-note">
          <p>
            <strong>
              Última validación · {verdictLabels[previous.verdict]}
            </strong>
          </p>
          <p className="preserve-lines">{previous.justification}</p>
          <p className="ui-field__hint">
            {activity.find(entry => entry.objectType === 'ValidacionDocumento' && entry.objectId === previous.id)?.actor ?? 'Autor no registrado'} · {date(previous.createdAt)}
          </p>
          <p className="ui-field__hint">
            {
              workspace.validations.filter((v) => v.evidenceId === document.id)
                .length
            }{' '}
            registros en el historial de este documento.
          </p>
        </div>
      )}
      <details><summary>Historial de decisiones</summary>{workspace.validations.filter(v => v.evidenceId === document.id).toReversed().map(v => <div className="record-note" key={v.id}><strong>{verdictLabels[v.verdict]} · versión {v.evidenceVersion ?? 1}</strong><p>{v.justification}</p><p className="ui-field__hint">{date(v.createdAt)}</p></div>)}</details>
    </Panel>
  )
}
