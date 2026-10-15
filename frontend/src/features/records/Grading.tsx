import { useState } from 'react'
import { Badge, Button, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { number, rubric, teachers, totalScore } from '../evaluation/model'
import { useGradebook } from './gradingModel'
import type { Records } from './model'
import type { Workspace } from '../evaluation/model'
import { RecordDocuments } from './TeacherRecords'

const classCriteria = [['Personalidad, presencia y dominio del auditorio', 1], ['Conocimiento y dominio de la asignatura', 3], ['Respuesta a preguntas del jurado', 3], ['Uso apropiado de recursos didácticos', 1]] as const



export function Grading({ gradebook, records, workspace }: { gradebook: ReturnType<typeof useGradebook>; records: Records; workspace: Workspace }) {
  const { value: book, save, notice } = gradebook
  const [teacherId, setTeacherId] = useState('D-003')
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('ajuste')
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState('')
  const [reason, setReason] = useState('')
  const [date, setDate] = useState('')
  const [values, setValues] = useState<string[]>(['', '', '', ''])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const teacher = teachers.find(t => t.id === teacherId)!
  const scores = book.scores[teacher.id] ?? teacher.scores
  const total = totalScore(scores)
  const criteria = mode === 'clase' ? classCriteria : [['Entrevista personal', 2] as const]
  const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const matches = teachers.filter(t => t.department === 'Ingeniería de Sistemas' && normalize(t.name).includes(normalize(query)))
  const selectedVisible = matches.some(t => t.id === teacherId)
  function reset() { setScore(''); setReason(''); setDate(''); setValues(['', '', '', '']); setMessage(''); setError('') }
  function record(next: number[], rubricIndex: number, justification: string, exams = book.exams) {
    save({ scores: { ...book.scores, [teacher.id]: next }, exams, history: [...book.history, { id: crypto.randomUUID(), teacherId: teacher.id, rubric: rubricIndex, before: scores[rubricIndex], after: next[rubricIndex], reason: justification, date: new Date().toISOString() }] })
    setMessage('Calificación guardada. Se actualizaron el puntaje del rubro y el total.'); setError('')
  }
  return <div className="ui-stack page-sections"><Panel className="ui-stack"><h2>Seleccionar docente asignado</h2><Input label="Buscar por nombre" type="search" value={query} onChange={e => setQuery(e.target.value)} /><div className="flex flex-wrap gap-2">{matches.map(t => <Button variant={teacherId === t.id ? 'primary' : 'secondary'} key={t.id} onClick={() => { setTeacherId(t.id); reset() }}>{t.name}</Button>)}</div>{!matches.length && <Notice>No hay docentes asignados que coincidan con la búsqueda.</Notice>}</Panel>
    {notice && <Notice tone="warning">{notice}</Notice>}
    {selectedVisible && <><Panel glass className="ui-stack"><div className="section-heading"><div><h2>{teacher.name}</h2><p className="ui-muted">{teacher.category} · {teacher.department}</p></div><Badge tone={total >= 55 ? 'success' : 'warning'}>{number(total)} / 100 · {total >= 55 ? 'Cumple mínimo de 55' : 'No alcanza 55'}</Badge></div><p className="ui-muted">El mínimo se comprueba sin redondear. No acredita por sí solo los requisitos de promoción.</p></Panel>
    <RecordDocuments teacherId={teacher.id} records={records} workspace={workspace} />
    <Panel className="ui-stack"><h2>Puntajes por rubro</h2><div className="overflow-x-auto"><table className="data-table"><caption className="sr-only">Puntajes actuales y límites de la tabla vigente</caption><thead><tr><th scope="col">Rubro</th><th scope="col">Puntaje</th><th scope="col">Máximo</th></tr></thead><tbody>{rubric.map(([label, max], i) => <tr key={label}><th scope="row">{i + 1}. {label}</th><td>{number(scores[i])}</td><td>{max}</td></tr>)}</tbody><tfoot><tr><th scope="row">Total</th><td>{number(total)}</td><td>100</td></tr></tfoot></table></div></Panel>
    <Panel className="ui-stack"><h2>Registrar calificación</h2>{teacher.complete && <Notice tone="warning">La evaluación está concluida. Selecciona un docente con evaluación en curso para registrar calificaciones.</Notice>}
      <Select label="Operación" value={mode} onChange={e => { setMode(e.target.value); reset() }}><option value="ajuste">Ajustar puntaje de rubro</option><option value="clase">Calificar clase magistral</option><option value="entrevista">Calificar entrevista personal</option></Select>
      <form className="ui-stack" onSubmit={e => {
        e.preventDefault(); setError(''); setMessage('')
        if (teacher.complete) return
        if (!reason.trim()) { setError('Escribe una justificación u observación.'); return }
        const next = [...scores]
        if (mode === 'ajuste') {
          const value = Number(score)
          if (score === '' || !Number.isFinite(value) || value < 0 || value > rubric[index][1]) { setError('El puntaje debe estar dentro del máximo del rubro.'); return }
          if (index === 4) { setError('Registra clase y entrevista en sus formularios para conservar el desglose.'); return }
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
        <fieldset className="m-0 min-w-0 border-0 p-0" disabled={teacher.complete}>
          <div className="grid gap-4 md:grid-cols-2">{mode === 'ajuste' ? <><Select label="Rubro a ajustar" value={index} onChange={e => { setIndex(Number(e.target.value)); setScore('') }}>{rubric.map(([label], i) => <option key={label} value={i} disabled={i === 4}>{label}</option>)}</Select><Input label={`Nuevo puntaje (máximo ${rubric[index][1]})`} required type="number" min={0} max={rubric[index][1]} step="any" value={score} onChange={e => setScore(e.target.value)} /></> : <><Input label="Fecha de la prueba (obligatoria)" type="date" required value={date} onChange={e => setDate(e.target.value)} />{criteria.map(([label, max], i) => <Input key={label} label={`${label} (máximo ${max})`} type="number" min={0} max={max} step="any" required value={values[i]} onChange={e => setValues(values.map((v, j) => j === i ? e.target.value : v))} />)}</>}</div>
          <Textarea label={mode === 'ajuste' ? 'Justificación del ajuste (obligatoria)' : 'Observaciones de la prueba (obligatorias)'} required value={reason} onChange={e => setReason(e.target.value)} />
          <div className="mt-4"><Button type="submit">Guardar {mode === 'ajuste' ? 'ajuste' : mode === 'clase' ? 'clase magistral' : 'entrevista'}</Button></div>
        </fieldset>
      </form>{error && <Notice tone="danger">{error}</Notice>}{message && <Notice tone="success">{message}</Notice>}
    </Panel>
    <Panel className="ui-stack"><h2>Historial de calificaciones y ajustes</h2>{book.history.filter(h => h.teacherId === teacher.id).length === 0 && <p className="ui-muted">Todavía no se han registrado cambios de puntaje.</p>}{book.history.filter(h => h.teacherId === teacher.id).slice().reverse().map(h => <div key={h.id} className="border-b border-[var(--color-border)] py-3"><strong>{rubric[h.rubric][0]} · {number(h.before)} → {number(h.after)}</strong><p>{h.reason}</p><p className="ui-muted">{new Date(h.date).toLocaleString('es-PE')}</p></div>)}</Panel></>}
  </div>
}
