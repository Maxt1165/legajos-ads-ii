import { useState } from 'react'
import { Badge, Button, ButtonGroup, EmptyState, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { date as formatDate, latestValidation, number, rubric, totalScore } from '../evaluation/model'
import type { Teacher, Workspace } from '../evaluation/model'
import type { Records } from './model'
import type { TableVersion } from '../admin/model'
import type { Gradebook } from './gradingModel'
import { calculateMerits } from './scoring'
import type { MeritGrade } from './scoring'
import { criterionItem } from '../admin/relations'
import { resolveMeritItem } from './items'
import { ScoresTable } from '../evaluation/shared'
import { href } from '../../app/navigation'

const classCriteria = [['Personalidad, presencia y dominio del auditorio', 1], ['Conocimiento y dominio de la asignatura', 3], ['Respuesta a preguntas del jurado', 3], ['Uso apropiado de recursos didácticos', 1]] as const

type Props = {
  teacher: Teacher
  workspace: Workspace
  records: Records
  table: TableVersion
  gradebook: { value: Gradebook; save: (next: Gradebook) => void; notice: string }
  closureIssues: string[]
  close: (acta: string) => void
  readOnly?: boolean
}
export function Grading({ teacher, workspace, records, table, gradebook, closureIssues, close, readOnly = false }: Props) {
  const { value: book, save: commitGrades, notice } = gradebook
  const [mode, setMode] = useState('ajuste')
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState('')
  const [reason, setReason] = useState('')
  const [date, setDate] = useState('')
  const [values, setValues] = useState<string[]>(['', '', '', ''])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [acta, setActa] = useState('')
  const [closing, setClosing] = useState(false)
  const [item, setItem] = useState<MeritGrade>({ meritId: '', criterionId: '', quantity: 1, bonus: false, scope: '' })
  const [conditions, setConditions] = useState(false)
  const selectedMerit = records.merits.find(m => m.id === item.meritId)
  const criterion = table.criteria.find(c => c.id === item.criterionId)
  const eligible = records.merits.filter(m => latestValidation(workspace, m.id)?.verdict === 'aprobado')
  const grades = book.items?.[teacher.id] ?? []
  const scores = book.scores[teacher.id] ?? teacher.scores
  const total = totalScore(scores)
  const locked = teacher.complete || readOnly
  const criteria = mode === 'clase' ? classCriteria : [['Entrevista personal', 2] as const]
  function save(next: Gradebook) {
    try { commitGrades(next); return true }
    catch (cause) { setError((cause as Error).message); return false }
  }
  function chooseMode(next: string) {
    setMode(next); setMessage(''); setError(''); setScore('')
    const exam = book.exams[`${teacher.id}-${next}`]
    setReason(exam?.observations ?? ''); setDate(exam?.date ?? ''); setValues(exam?.values.map(String) ?? ['', '', '', ''])
  }
  function record(next: number[], rubricIndex: number, justification: string, exams = book.exams) {
    if (!save({ ...book, scores: { ...book.scores, [teacher.id]: next }, exams, history: [...book.history, { id: crypto.randomUUID(), teacherId: teacher.id, rubric: rubricIndex, before: scores[rubricIndex], after: next[rubricIndex], reason: justification, date: new Date().toISOString() }] })) return
    setMessage('Calificación guardada. El puntaje y el total se actualizaron.'); setError('')
  }
  return <div className="ui-stack page-sections">
    {notice && <Notice tone="warning">{notice}
    </Notice>}
    <Panel className="ui-stack">
      <div className="section-heading">
        <h2>Puntajes de la evaluación</h2>
        <Badge tone={total >= 55 ? 'success' : 'warning'}>{number(total)} / 100 · {total >= 55 ? 'Cumple mínimo de 55' : 'No alcanza 55'}
        </Badge>
      </div>
      <p className="ui-muted">Tabla: {table.name}. El mínimo se comprueba sin redondear. El puntaje no acredita por sí solo los requisitos de promoción.</p>
      <ScoresTable scores={scores} />
    </Panel>
    {!locked && <Panel className="ui-stack">
      <h2>Valoración de méritos</h2>
      <p className="ui-muted">Selecciona una evidencia aprobada y confirma las condiciones del criterio. El cálculo aplica unidades, bonificaciones, exclusiones y topes de la tabla vinculada a la convocatoria.</p>
      <form className="ui-stack" onSubmit={e => {
        e.preventDefault(); setError(''); setMessage('')
        if (!selectedMerit || !criterion || criterion.rubric !== selectedMerit.rubric || !conditions || !Number.isFinite(item.quantity) || item.quantity <= 0) { setError('Selecciona un mérito, un criterio y una cantidad válida; confirma las condiciones de aplicación.'); return }
        const nextItems = [...grades.filter(g => g.meritId !== item.meritId), { ...item, conditionsConfirmed: conditions, versionId: latestValidation(workspace, item.meritId)?.versionId }]
        try { calculateMerits(table, nextItems) } catch (cause) { setError((cause as Error).message); return }
        if (!save({ ...book, items: { ...book.items, [teacher.id]: nextItems } })) return
        setMessage('Valoración guardada. Pulsa Calcular puntajes para aplicar las reglas.'); setConditions(false)
      }}>
        <div className="two-columns">
          <Select label="Mérito con evidencia aprobada" required value={item.meritId} onChange={e => { setItem({ meritId: e.target.value, criterionId: '', quantity: 1, bonus: false, scope: '' }); setConditions(false) }}>
            <option value="">Seleccionar mérito</option>{eligible.map(m => <option key={m.id} value={m.id}>{m.description}
            </option>)}
          </Select>
          <Select label="Criterio de la tabla" required value={item.criterionId} onChange={e => { setItem({ ...item, criterionId: e.target.value, quantity: table.criteria.find(c => c.id === e.target.value)?.exclusive ? 1 : item.quantity }); setConditions(false) }}>
            <option value="">Seleccionar criterio</option>{table.criteria.filter(c => selectedMerit && c.rubric === selectedMerit.rubric && criterionItem(c)?.id === resolveMeritItem(selectedMerit)?.id).map(c => <option value={c.id} key={c.id}>{c.name} · {c.unit} puntos</option>)}
          </Select>
          <Input label="Cantidad acreditada" disabled={criterion?.exclusive} hint={criterion?.exclusive ? 'Un único grado, nivel o tramo excluyente.' : undefined} required type="number" min="0.0001" step="any" value={item.quantity} onChange={e => setItem({ ...item, quantity: Number(e.target.value) })} />{selectedMerit?.rubric === 7 && <Input label="Idioma evaluado" required value={item.scope} onChange={e => setItem({ ...item, scope: e.target.value })} />}
        </div>
        {criterion && <>
          <Notice>{criterion.restriction || 'Confirma la pertinencia de la evidencia para el criterio seleccionado.'} Tope del criterio: {criterion.cap}; tope de grupo: {criterion.groupCap}.</Notice>{criterion.bonus > 0 && <label className="ui-inline">
            <input type="checkbox" checked={item.bonus} onChange={e => setItem({ ...item, bonus: e.target.checked })} />Corresponde bonificación de {criterion.bonus} por unidad.</label>}
          <label className="ui-inline">
            <input type="checkbox" required checked={conditions} onChange={e => setConditions(e.target.checked)} />Verifiqué los requisitos y restricciones de este criterio.</label>
        </>}
        <Button disabled={!eligible.length} type="submit">Guardar valoración</Button>
        {!eligible.length && <Notice tone="warning">Aprueba la evidencia desde <a href={href('documentos', teacher.id)}>Documentación</a> para poder valorarla.</Notice>}
      </form>
      {grades.map(g => <div className="dashboard-row" key={g.meritId}>
        <div>
          <strong>{records.merits.find(m => m.id === g.meritId)?.description}
          </strong>
          <p className="ui-muted">{table.criteria.find(c => c.id === g.criterionId)?.name} · Cantidad: {g.quantity}{g.scope && ` · ${g.scope}`}{g.bonus && ' · Con bonificación'}
          </p>
        </div>
        <ButtonGroup label="Modificar valoración">
          <Button variant="secondary" onClick={() => { setItem({ ...g }); setConditions(false) }}>Editar valoración</Button>
          <Button variant="danger" onClick={() => { if (save({ ...book, items: { ...book.items, [teacher.id]: grades.filter(v => v.meritId !== g.meritId) } })) setMessage('Valoración retirada. Vuelve a calcular para actualizar los puntajes.') }}>Retirar valoración</Button>
        </ButtonGroup>
      </div>)}
      {!grades.length && <EmptyState title="Aún no hay méritos valorados">Guarda una valoración para aplicar los criterios de la tabla.</EmptyState>}
      <p className="ui-field__hint">Calcular reemplaza los puntajes documentales por las valoraciones guardadas y conserva clase y entrevista. Puedes registrar ajustes justificados después del cálculo.</p>
      <Button disabled={!grades.length} onClick={() => {
        setError('')
        if (grades.some(g => latestValidation(workspace, g.meritId)?.verdict !== 'aprobado')) { setError('Una evidencia valorada cambió o dejó de estar aprobada. Revísala antes de calcular.'); return }
        try {
          const next = calculateMerits(table, grades); next[4] = scores[4]
          if (!save({ ...book, scores: { ...book.scores, [teacher.id]: next }, history: [...book.history, ...rubric.flatMap((_, i) => i !== 4 && scores[i] !== next[i] ? [{ id: crypto.randomUUID(), teacherId: teacher.id, rubric: i, before: scores[i], after: next[i], reason: `Cálculo según ${table.name}`, date: new Date().toISOString() }] : [])] })) return
          setMessage('Puntajes calculados con los criterios de la convocatoria.')
        } catch (cause) { setError((cause as Error).message) }
      }}>Calcular puntajes</Button>
    </Panel>}
    <Panel className="ui-stack">
      <h2>{teacher.complete ? 'Calificación registrada' : 'Ajustes y pruebas de evaluación'}
      </h2>{locked ? <Notice>Calificaciones en modo de consulta. Los puntajes se conservan para la recomendación y el informe.</Notice> : <>
        <Select label="Operación" value={mode} onChange={e => chooseMode(e.target.value)}>
          <option value="ajuste">Ajustar puntaje de rubro</option>
          <option value="clase">Calificar clase magistral</option>
          <option value="entrevista">Calificar entrevista personal</option>
        </Select>
        <form className="ui-stack" onSubmit={e => {
          e.preventDefault(); setError(''); setMessage('')
          if (!reason.trim()) { setError('Escribe una justificación u observación.'); return }
          const next = [...scores]
          if (mode === 'ajuste') {
            const value = Number(score)
            if (score === '' || !Number.isFinite(value) || value < 0 || value > rubric[index][1] || index === 4) { setError('El puntaje debe estar dentro del máximo del rubro.'); return }
            next[index] = value; record(next, index, reason.trim())
          } else {
            const points = criteria.map((_, i) => Number(values[i]))
            if (!date || criteria.some(([, max], i) => values[i] === '' || !Number.isFinite(points[i]) || points[i] < 0 || points[i] > max)) { setError('Completa la fecha y cada criterio respetando su límite.'); return }
            const classExam = book.exams[`${teacher.id}-clase`]
            if (mode === 'entrevista' && (!classExam || date < classExam.date)) { setError('Registra primero la clase magistral. La entrevista no puede tener una fecha anterior.'); return }
            const exams = { ...book.exams, [`${teacher.id}-${mode}`]: { date, values: points, observations: reason.trim() } }
            const interviewExam = exams[`${teacher.id}-entrevista`]
            if (mode === 'clase' && interviewExam && date > interviewExam.date) { setError('La clase no puede tener una fecha posterior a la entrevista registrada.'); return }
            next[4] = totalScore([...(exams[`${teacher.id}-clase`]?.values ?? []), ...(exams[`${teacher.id}-entrevista`]?.values ?? [])])
            record(next, 4, `${mode === 'clase' ? 'Clase magistral' : 'Entrevista'} (${date}): ${reason.trim()}`, exams)
          }
        }}>
          <div className="two-columns">{mode === 'ajuste' ? <>
            <Select label="Rubro a ajustar" value={index} onChange={e => { setIndex(Number(e.target.value)); setScore('') }}>{rubric.map(([label], i) => <option key={label} value={i} disabled={i === 4}>{label}
            </option>)}
            </Select>
            <Input label={`Nuevo puntaje (máximo ${rubric[index][1]})`} required type="number" min={0} max={rubric[index][1]} step="any" value={score} onChange={e => setScore(e.target.value)} />
          </> : <>
            <Input label="Fecha de la prueba" type="date" required value={date} onInput={e => setDate(e.currentTarget.value)} />{criteria.map(([label, max], i) => <Input key={label} label={`${label} (máximo ${max})`} type="number" min={0} max={max} step="any" required value={values[i] ?? ''} onChange={e => setValues(current => { const next = [...current]; next[i] = e.target.value; return next })} />)}
          </>}
          </div>
          <Textarea label={mode === 'ajuste' ? 'Justificación del ajuste' : 'Observaciones de la prueba'} required value={reason} onChange={e => setReason(e.target.value)} />
          <Button type="submit">Guardar {mode === 'ajuste' ? 'ajuste' : mode === 'clase' ? 'clase magistral' : 'entrevista'}
          </Button>
        </form>
      </>}{error && <Notice tone="danger">{error}
      </Notice>}{message && <Notice tone="success">{message}
      </Notice>}
    </Panel>
    <Panel className="ui-stack">
      <h2>Clase magistral y entrevista registradas</h2>{(['clase', 'entrevista'] as const).map(key => {
        const exam = book.exams[`${teacher.id}-${key}`]; return <div key={key}>
          <h3>{key === 'clase' ? 'Clase magistral' : 'Entrevista'}
          </h3>{exam ? <>
            <p>{exam.date} · {number(totalScore(exam.values))} / {key === 'clase' ? 8 : 2}
            </p>
            <p className="ui-muted">{exam.observations}
            </p>
          </> : <p className="ui-muted">Pendiente de registro.</p>}
        </div>
      })}
    </Panel>
    <Panel className="ui-stack">
      <h2>Cierre de evaluación</h2>{teacher.complete ? <>
        <Notice tone="success">Evaluación concluida{teacher.evaluatedAt ? ` el ${formatDate(teacher.evaluatedAt)}` : ''}. Acta: {workspace.evaluations?.[teacher.id]?.acta ?? 'Acta registrada'}.</Notice>
        <a href={href('recomendaciones', teacher.id)}>Continuar con la recomendación</a>
      </> : <>{closureIssues.length > 0 && <Notice tone="warning">{closureIssues.join(' ')}
      </Notice>}
        <Input label="Referencia del acta de evaluación" required value={acta} onChange={e => setActa(e.target.value)} hint="Identifica el acta de la sesión de evaluación." />
        <Button disabled={readOnly || closureIssues.length > 0 || !acta.trim()} onClick={() => setClosing(true)}>Concluir evaluación</Button>{closing && <Notice tone="warning">
          <p>Se cerrará la edición de calificaciones. Verifica el puntaje y el acta antes de confirmar.</p>
          <ButtonGroup label="Confirmar cierre">
            <Button disabled={readOnly || closureIssues.length > 0 || !acta.trim()} onClick={() => { close(acta.trim()); setClosing(false) }}>Confirmar cierre</Button>
            <Button variant="secondary" onClick={() => setClosing(false)}>Cancelar</Button>
          </ButtonGroup>
        </Notice>}
      </>}
    </Panel>
    <Panel className="ui-stack">
      <h2>Historial de calificaciones y ajustes</h2>{book.history.filter(h => h.teacherId === teacher.id).length === 0 && <p className="ui-muted">No se han registrado ajustes de calificación.</p>}{book.history.filter(h => h.teacherId === teacher.id).toReversed().map(h => <div key={h.id} className="record-note">
        <strong>{rubric[h.rubric][0]} · de {number(h.before)} a {number(h.after)}
        </strong>
        <p>{h.reason}
        </p>
        <p className="ui-muted">{formatDate(h.date)}
        </p>
      </div>)}
    </Panel>
  </div>
}
