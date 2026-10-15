import { useState } from 'react'
import { Badge, Button, ButtonGroup, EmptyState, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { evidence, rubric, teachers } from '../evaluation/model'
import type { Workspace } from '../evaluation/model'
import { instructions, missingRubrics, readAttachment, subitems, useLocalState } from './model'
import type { Attachment, Merit, Records, RecordView } from './model'

function FileList({ files }: { files: Attachment[] }) {
  const [preview, setPreview] = useState<Attachment | null>(null)
  return <div className="ui-stack">
    {files.map(file => <div className="flex flex-wrap items-center justify-between gap-2" key={file.id}><span>{file.name} · v{file.version}</span><Button variant="secondary" onClick={() => setPreview(file)}>Previsualizar</Button></div>)}
    {preview && <Panel className="ui-stack" aria-label={`Vista previa de ${preview.name}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><strong>{preview.name}</strong><Button variant="ghost" onClick={() => setPreview(null)}>Cerrar vista previa</Button></div>
      {preview.content.startsWith('data:image/') ? <img className="max-h-96 max-w-full object-contain" src={preview.content} alt={`Documento ${preview.name}`} /> : <object className="h-96 w-full" data={preview.content} type="application/pdf" aria-label={preview.name}><p>Tu navegador no permite mostrar este PDF. <a href={preview.content} download={preview.name}>Descargar documento</a></p></object>}
    </Panel>}
  </div>
}

function MeritEditor({ records, save }: { records: Records; save: (next: Records) => void }) {
  const [index, setIndex] = useState(0)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({ subitem: subitems[0][0], description: '', date: '', institution: '', quantity: '' })
  const [files, setFiles] = useState<Attachment[]>([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  function reset(destination = index) { setEditing(null); setFiles([]); setForm({ subitem: subitems[destination][0], description: '', date: '', institution: '', quantity: '' }) }
  function navigate(destination: number) {
    if (form.description.trim()) store(false)
    setIndex(destination); reset(destination)
  }
  function store(confirm = true) {
    if (records.presented || !form.description.trim()) return
    const merit: Merit = { ...form, description: form.description.trim(), id: editing ?? crypto.randomUUID(), rubric: index, files }
    save({ ...records, merits: [...records.merits.filter(m => m.id !== editing), merit] })
    setEditing(merit.id)
    if (confirm) setMessage('Mérito guardado. Puedes continuar con otro registro o cambiar de rubro.')
  }
  return <>
    {records.presented && <Notice tone="warning">Legajo presentado. La edición ordinaria está bloqueada. Las correcciones se realizan desde Subsanar observaciones.</Notice>}
    <Panel className="ui-stack" aria-labelledby="rubric-editor-title">
      <div className="section-heading"><h2 id="rubric-editor-title">Rubros del legajo</h2><Badge>{index + 1} / 11</Badge></div>
      <Select label="Seleccionar rubro" value={index} onChange={e => navigate(Number(e.target.value))}>{rubric.map(([name], i) => <option key={name} value={i}>{i + 1}. {name}</option>)}</Select>
      <Notice>{instructions[index]}</Notice>
      <form className="ui-stack" onSubmit={e => { e.preventDefault(); store(); reset() }}>
        <fieldset className="m-0 min-w-0 border-0 p-0" disabled={!!records.presented || reading}>
          <div className="grid gap-4 md:grid-cols-2">
            <Select label="Subítem" value={form.subitem} onChange={e => setForm({ ...form, subitem: e.target.value })}>{subitems[index].map(item => <option key={item}>{item}</option>)}</Select>
            <Input label="Fecha del mérito (obligatoria)" type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            <Input label="Institución o entidad emisora (obligatoria)" required value={form.institution} onChange={e => setForm({ ...form, institution: e.target.value })} />
            <Input label="Duración, cantidad o nivel" hint="Según el subítem: horas, años de ejercicio, número de tesis o nivel de idioma." value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
          </div>
          <Textarea label="Descripción del mérito (obligatoria)" required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <Input label="Adjuntar evidencia" type="file" accept="application/pdf,image/png,image/jpeg" hint="PDF, PNG o JPG; máximo 2 MB por archivo. Reemplazar conserva las versiones anteriores." onChange={async e => {
            const file = e.target.files?.[0]; if (!file) return
            setReading(true); setError('')
            try { const attachment = await readAttachment(file, files.length + 1); setFiles(current => [...current, attachment]) }
            catch (cause) { setError((cause as Error).message) } finally { setReading(false) }
          }} />
          <div className="mt-4"><Button type="submit">{editing ? 'Guardar cambios' : 'Guardar mérito'}</Button></div>
        </fieldset>
      </form>
      {reading && <Notice>Leyendo archivo…</Notice>}{error && <Notice tone="danger">{error}</Notice>}
      <FileList files={files} />
      {!records.presented && files.length > 0 && <Button variant="danger" onClick={() => { if (window.confirm('¿Eliminar la evidencia seleccionada del mérito? Guarda los cambios para confirmar.')) setFiles([]) }}>Eliminar evidencia del mérito</Button>}
      {message && <Notice tone="success">{message}</Notice>}
      <ButtonGroup label="Navegar por rubros"><Button variant="secondary" disabled={index === 0 || reading} onClick={() => navigate(index - 1)}>Anterior</Button><Button variant="secondary" disabled={index === 10 || reading} onClick={() => navigate(index + 1)}>Siguiente</Button></ButtonGroup>
    </Panel>
    <Panel className="ui-stack" aria-labelledby="saved-merits-title"><h2 id="saved-merits-title">Méritos registrados en este rubro</h2>
      {records.merits.filter(m => m.rubric === index).map(m => <Panel key={m.id} className="ui-stack"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3>{m.description}</h3><p className="ui-muted">{m.subitem} · {m.institution} · {m.date}</p></div><Button variant="secondary" onClick={() => { setEditing(m.id); setForm(m); setFiles(m.files); setMessage('') }}>{records.presented ? 'Ver datos' : 'Editar mérito'}</Button></div><FileList files={m.files} /></Panel>)}
      {!records.merits.some(m => m.rubric === index) && <EmptyState title="Sin méritos registrados">Completa el formulario para agregar un antecedente.</EmptyState>}
    </Panel>
  </>
}

function Presentation({ records, save }: { records: Records; save: (next: Records) => void }) {
  const [confirmed, setConfirmed] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const missing = missingRubrics(records)
  return <Panel className="ui-stack" aria-labelledby="presentation-title"><h2 id="presentation-title">Resumen de presentación</h2>
    <dl className="grid gap-3 md:grid-cols-2"><div><dt>Docente</dt><dd>Ana Torres Vásquez</dd></div><div><dt>Facultad</dt><dd>Ingeniería Industrial</dd></div><div><dt>Méritos registrados</dt><dd>{records.merits.length}</dd></div><div><dt>Proceso</dt><dd>Ratificación y propuesta de promoción · 2026</dd></div></dl>
    {records.presented ? <Notice tone="success">Presentación registrada: {new Date(records.presented).toLocaleString('es-PE')}. Se bloqueó la edición ordinaria.</Notice> : <>
      <Button variant="secondary" onClick={() => setReviewed(true)}>Comprobar documentación</Button>
      {reviewed && <><Notice tone={missing.length ? 'warning' : 'success'}>{missing.length ? 'Los siguientes rubros no tienen evidencia registrada. Revisa si corresponden a tu postulación; esta comprobación no certifica admisibilidad.' : 'Todos los rubros documentales tienen al menos una evidencia.'}</Notice>
        {missing.length > 0 && <ul className="list-disc pl-6">{missing.map(i => <li key={i}>{rubric[i][0]}</li>)}</ul>}
        <p className="ui-muted">La clase magistral y entrevista serán registradas por la comisión. La recepción no implica aprobación de los méritos.</p>
        <label className="flex items-start gap-3"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />He revisado el resumen y confirmo la presentación de mi legajo.</label>
        <Button disabled={!confirmed || records.merits.length === 0} onClick={() => save({ ...records, presented: new Date().toISOString() })}>Confirmar presentación</Button>
        {!records.merits.length && <Notice tone="warning">Registra al menos un mérito antes de presentar el legajo.</Notice>}
      </>}
    </>}
  </Panel>
}

function Observations({ records, save, correction }: { records: Records; save: (next: Records) => void; correction: boolean }) {
  const [selected, setSelected] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState<Record<string, { correction: string; files: Attachment[] }>>({})
  const observation = records.observations.find(o => o.id === selected)
  const pending = records.observations.filter(o => !o.sent && !o.resolved)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
  const canSend = pending.length > 0 && pending.every(o => o.deadline >= today && o.correction.trim() && o.files.length)
  return <Panel className="ui-stack" aria-labelledby="observations-title"><div className="section-heading"><h2 id="observations-title">{correction ? 'Corregir observaciones' : 'Estado y observaciones'}</h2><Badge tone={records.presented ? 'info' : 'neutral'}>{records.correctionSent ? 'Subsanación enviada' : records.observations.length ? 'Con observaciones' : records.presented ? 'Presentado' : 'Borrador'}</Badge></div>
    {records.correctionSent && <Notice tone="success">Envío registrado: {new Date(records.correctionSent).toLocaleString('es-PE')}. Pendiente de revisión por la comisión.</Notice>}
    {records.observations.length === 0 && <EmptyState title="No tienes observaciones documentales">Las observaciones de la comisión aparecerán aquí cuando sean registradas.</EmptyState>}
    {records.observations.map(o => <Button key={o.id} variant="secondary" onClick={() => setSelected(o.id)}>{o.title} · {o.resolved ? 'Subsanada' : o.sent ? 'En revisión' : 'Pendiente'}</Button>)}
    {observation && <Panel className="ui-stack"><h3>{observation.title}</h3><p>{observation.detail}</p><p>Rubro: {rubric[observation.rubric]?.[0]}</p><p>Registro: {observation.registered} · Vencimiento comunicado: {observation.deadline}</p>
      {correction && !observation.sent && !observation.resolved && <>
        <Textarea label="Corrección realizada (obligatoria)" disabled={!!observation.deadline && observation.deadline < today} value={draft[observation.id]?.correction ?? observation.correction} onChange={e => setDraft({ ...draft, [observation.id]: { correction: e.target.value, files: draft[observation.id]?.files ?? observation.files } })} />
        <Input label="Adjuntar versión corregida" type="file" accept="application/pdf,image/png,image/jpeg" disabled={busy || (!!observation.deadline && observation.deadline < today)} onChange={async e => {
          const file = e.target.files?.[0]; if (!file) return
          setBusy(true)
          try { const attachment = await readAttachment(file, observation.files.length + 2); setDraft(current => ({ ...current, [observation.id]: { correction: current[observation.id]?.correction ?? observation.correction, files: [...(current[observation.id]?.files ?? observation.files), attachment] } })) }
          catch (cause) { setMessage((cause as Error).message) } finally { setBusy(false) }
        }} />
        <Button disabled={busy || (!!observation.deadline && observation.deadline < today)} onClick={() => { save({ ...records, observations: records.observations.map(o => o.id === observation.id ? { ...o, ...draft[o.id] } : o) }); setMessage('Borrador de correcciones guardado. Aún no se ha enviado.') }}>Guardar correcciones</Button>
        {observation.deadline < today && <Notice tone="warning">El plazo comunicado ha vencido. Consulta a la comisión evaluadora.</Notice>}
      </>}
      <FileList files={draft[observation.id]?.files ?? observation.files} />
    </Panel>}
    {correction && pending.length > 0 && <><p className="ui-muted">Guarda las correcciones de cada observación antes de enviarlas. El plazo es de tres días hábiles según la comunicación de la comisión.</p><Button disabled={!canSend || busy} onClick={() => { const sent = new Date().toISOString(); save({ ...records, correctionSent: sent, observations: records.observations.map(o => ({ ...o, sent: o.sent ?? sent })) }); setMessage('Subsanación enviada a revisión. Las observaciones se mantienen pendientes de verificación.') }}>Enviar subsanación</Button></>}
    {message && <Notice>{message}</Notice>}
  </Panel>
}

export type RecordStore = ReturnType<typeof useLocalState<Records>>
export function TeacherRecords({ view, workspace, recordStore }: { view: RecordView; workspace: Workspace; recordStore: RecordStore }) {
  const { value: records, save, notice } = recordStore
  // Las observaciones de CU06 se consultan sin modificar el módulo existente.
  const imported = workspace.validations.filter(v => v.verdict === 'observado' && evidence.some(e => e.id === v.evidenceId && e.teacherId === 'D-001'))
  function synchronize() {
    save({ ...records, observations: [...records.observations, ...imported.filter(v => !records.observations.some(o => o.id === v.id)).map(v => ({ id: v.id, title: evidence.find(e => e.id === v.evidenceId)!.title, detail: v.justification, rubric: evidence.find(e => e.id === v.evidenceId)!.rubricIndex, registered: v.createdAt.slice(0, 10), deadline: '', correction: '', files: [] }))] })
  }
  return <div className="ui-stack page-sections">
    <Panel glass className="ui-stack"><p className="eyebrow">PORTAL DOCENTE · LEG-D-001</p><h2>Ana Torres Vásquez</h2><p className="ui-muted">Ingeniería de Sistemas · Facultad de Ingeniería Industrial · Asociado</p></Panel>
    {notice && <Notice tone="warning">{notice}</Notice>}
    {view === 'registro' && <MeritEditor records={records} save={save} />}
    {view === 'presentacion' && <Presentation records={records} save={save} />}
    {(view === 'estado' || view === 'subsanacion') && <>
      {imported.some(v => !records.observations.some(o => o.id === v.id)) && <Button variant="secondary" onClick={synchronize}>Consultar nuevas observaciones de la comisión</Button>}
      {records.observations.some(o => !o.deadline) && <Notice tone="warning">La fecha de vencimiento aún no ha sido comunicada. Consulta a la comisión para habilitar el envío de correcciones.</Notice>}
      <Observations records={records} save={save} correction={view === 'subsanacion'} />
    </>}
  </div>
}

export function AssignedRecords({ workspace, recordStore }: { workspace: Workspace; recordStore: RecordStore }) {
  const { value: records } = recordStore
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  const [rubricIndex, setRubricIndex] = useState(-1)
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const assigned = teachers.filter(t => t.department === 'Ingeniería de Sistemas')
  const matches = assigned.filter(t => normalize(t.name).includes(normalize(query.trim())))
  const teacher = matches.find(t => t.id === selected)
  return <div className="ui-stack page-sections"><Panel className="ui-stack"><h2>Buscar en mi comisión</h2><p className="ui-muted">Departamento de Ingeniería de Sistemas · Convocatoria 2026</p><Input label="Nombre del docente" type="search" value={query} onChange={e => setQuery(e.target.value)} />
    {matches.map(t => <Button variant="secondary" key={t.id} onClick={() => { setSelected(t.id); setRubricIndex(-1) }}>{t.name} · {t.category}</Button>)}
    {!matches.length && <EmptyState title="Sin coincidencias en los legajos asignados">Prueba con otro nombre.</EmptyState>}
  </Panel>{teacher && <Panel className="ui-stack"><h2>{teacher.name}</h2><p>{teacher.faculty} · {teacher.process}</p><Select label="Filtrar documentación por rubro" value={rubricIndex} onChange={e => setRubricIndex(Number(e.target.value))}><option value={-1}>Todos los rubros</option>{rubric.map(([name], i) => <option value={i} key={name}>{name}</option>)}</Select>
    {teacher.id === 'D-001' && records.merits.filter(m => rubricIndex === -1 || m.rubric === rubricIndex).map(m => <Panel key={m.id} className="ui-stack"><h3>{m.description}</h3><p>{m.subitem} · {m.institution} · {m.date}</p><FileList files={m.files} /></Panel>)}
    {evidence.filter(item => item.teacherId === teacher.id && (rubricIndex === -1 || item.rubricIndex === rubricIndex)).map(item => <Panel className="ui-stack" key={item.id}><h3>{item.title}</h3><p>{item.description}</p><p className="ui-muted">{item.issuer} · {item.issued}</p><details><summary>Consultar documento y observaciones</summary><p>{item.detail}</p>{workspace.validations.filter(v => v.evidenceId === item.id).map(v => <p key={v.id}><Badge>{v.verdict}</Badge> {v.justification}</p>)}</details></Panel>)}
    {!evidence.some(item => item.teacherId === teacher.id && (rubricIndex === -1 || item.rubricIndex === rubricIndex)) && <EmptyState title="Sin documentación en este rubro">Selecciona otro rubro para continuar.</EmptyState>}
  </Panel>}</div>
}
