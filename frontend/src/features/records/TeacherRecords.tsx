import { useState } from 'react'
import { Badge, Button, ButtonGroup, EmptyState, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { allEvidence, latestValidation, rubric, teachers } from '../evaluation/model'
import type { Workspace } from '../evaluation/model'
import { canPresent, canSendCorrections, hasAttachments, instructions, missingRubrics, readAttachment, subitems, useLocalState } from './model'
import type { Attachment, Merit, Records, RecordView } from './model'
import { documentFiles, observationsForRecords } from './documentWorkflow'

export function FileList({ files }: { files: Attachment[] }) {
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
  const merits = records.draftMerits ?? records.merits
  const [index, setIndex] = useState(0)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({ subitem: subitems[0][0], description: '', date: '', institution: '', quantity: '' })
  const [files, setFiles] = useState<Attachment[]>([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  function reset(destination = index) { setEditing(null); setFiles([]); setForm({ subitem: subitems[destination][0], description: '', date: '', institution: '', quantity: '' }) }
  function navigate(destination: number) {
    if (form.description.trim() || form.date || form.institution || form.quantity || files.length) store(false)
    setIndex(destination); reset(destination)
  }
  function store(confirm = true) {
    if (records.presented) return
    const merit: Merit = { ...form, description: form.description.trim(), id: editing ?? crypto.randomUUID(), rubric: index, files }
    save({ ...records, draftMerits: [...merits.filter(m => m.id !== editing), merit] })
    setEditing(merit.id)
    if (confirm) setMessage('Mérito añadido al borrador. Al terminar los rubros, guarda el legajo para confirmar los cambios.')
  }
  return <>
    {records.presented && <Notice tone="warning">Legajo presentado. La edición ordinaria está bloqueada. Las correcciones se realizan desde Subsanar observaciones.</Notice>}
    <Panel className="ui-stack" aria-labelledby="rubric-editor-title">
      <div className="section-heading"><h2 id="rubric-editor-title">Rubros del legajo</h2><Badge>{index + 1} / 11</Badge></div>
      <Select label="Seleccionar rubro" disabled={reading} value={index} onChange={e => navigate(Number(e.target.value))}>{rubric.map(([name], i) => <option key={name} value={i}>{i + 1}. {name}</option>)}</Select>
      <Notice>{instructions[index]}</Notice>
      {!records.presented && <Notice>Los cambios se conservan como borrador al navegar por los rubros. Al terminar, selecciona Guardar legajo.</Notice>}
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
          <div className="mt-4"><Button type="submit">{editing ? 'Actualizar mérito en borrador' : 'Añadir mérito al borrador'}</Button></div>
        </fieldset>
      </form>
      {reading && <Notice>Leyendo archivo…</Notice>}{error && <Notice tone="danger">{error}</Notice>}
      <FileList files={files} />
      {!records.presented && files.length > 0 && <Button variant="danger" onClick={() => { if (window.confirm('¿Eliminar la evidencia seleccionada del mérito? Guarda los cambios para confirmar.')) setFiles([]) }}>Eliminar evidencia del mérito</Button>}
      {message && <Notice tone="success">{message}</Notice>}
      <ButtonGroup label="Navegar por rubros"><Button variant="secondary" disabled={index === 0 || reading} onClick={() => navigate(index - 1)}>Anterior</Button><Button variant="secondary" disabled={index === 10 || reading} onClick={() => navigate(index + 1)}>Siguiente</Button></ButtonGroup>
    </Panel>
    <Panel className="ui-stack" aria-labelledby="saved-merits-title"><h2 id="saved-merits-title">Méritos registrados en este rubro</h2>
      {merits.filter(m => m.rubric === index).map(m => <Panel key={m.id} className="ui-stack"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3>{m.description || 'Mérito pendiente de completar'}</h3><p className="ui-muted">{m.subitem} · {m.institution} · {m.date}</p></div><Button variant="secondary" disabled={reading} onClick={() => { if (!records.presented && (form.description.trim() || form.date || form.institution || form.quantity || files.length)) { setError('Añade el mérito actual al borrador antes de abrir otro.'); return } setEditing(m.id); setForm(m); setFiles(m.files); setMessage('') }}>{records.presented ? 'Ver datos' : 'Editar mérito'}</Button></div><FileList files={m.files} /></Panel>)}
      {!merits.some(m => m.rubric === index) && <EmptyState title="Sin méritos registrados">Completa el formulario para agregar un antecedente.</EmptyState>}
      {!records.presented && <Button disabled={reading || (merits.length === 0 && !form.description.trim())} onClick={() => {
        const active = form.description.trim() || form.date || form.institution || form.quantity || files.length
        const next = active ? [...merits.filter(m => m.id !== editing), { ...form, id: editing ?? crypto.randomUUID(), rubric: index, files }] : merits
        if (next.some(m => !m.description.trim() || !m.date || !m.institution.trim())) { setError('Completa descripción, fecha e institución de cada mérito antes de guardar el legajo.'); return }
        save({ ...records, merits: next, draftMerits: undefined }); reset(); setError(''); setMessage('Legajo guardado. Los datos y documentos están disponibles para comprobar la presentación.')
      }}>Guardar legajo</Button>}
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
        {records.merits.map(merit => <details key={merit.id}><summary>{rubric[merit.rubric][0]} · {merit.description} · {merit.files.length} documentos</summary><FileList files={merit.files} /></details>)}
        {missing.length > 0 && <ul className="list-disc pl-6">{missing.map(i => <li key={i}>{rubric[i][0]}</li>)}</ul>}
        <p className="ui-muted">La clase magistral y entrevista serán registradas por la comisión. La recepción no implica aprobación de los méritos.</p>
        <label className="flex items-start gap-3"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />He revisado el resumen y confirmo la presentación de mi legajo.</label>
        <Button disabled={!confirmed || !canPresent(records)} onClick={() => { if (confirmed && canPresent(records)) save({ ...records, presented: new Date().toISOString() }) }}>Confirmar presentación</Button>
        {!hasAttachments(records) && <Notice tone="warning">Adjunta al menos un documento y guarda el legajo antes de presentarlo.</Notice>}
        {records.draftMerits !== undefined && <Notice tone="warning">Tienes cambios en borrador. Vuelve a Mi legajo docente y guarda el legajo antes de confirmar la presentación.</Notice>}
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
  const pending = records.observations.filter(o => !o.sent && !o.resolved && !o.superseded)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
  const canSend = canSendCorrections(records, today, Object.keys(draft).length > 0)
  return <Panel className="ui-stack" aria-labelledby="observations-title"><div className="section-heading"><h2 id="observations-title">{correction ? 'Corregir observaciones' : 'Estado y observaciones'}</h2><Badge tone={records.presented ? 'info' : 'neutral'}>{pending.length ? 'Con observaciones' : records.observations.some(o => o.sent && !o.resolved && !o.superseded) ? 'Subsanación en revisión' : records.observations.some(o => o.resolved) ? 'Observaciones subsanadas' : records.observations.length ? 'Con observaciones' : records.presented ? 'Presentado' : 'Borrador'}</Badge></div>
    {records.correctionSent && <Notice tone="success">Envío registrado: {new Date(records.correctionSent).toLocaleString('es-PE')}. Consulta el estado de revisión de cada observación.</Notice>}
    {records.observations.length === 0 && <EmptyState title="No tienes observaciones documentales">Las observaciones de la comisión aparecerán aquí cuando sean registradas.</EmptyState>}
    {records.observations.map(o => <Button key={o.id} variant="secondary" onClick={() => setSelected(o.id)}>{o.title} · {o.resolved ? 'Subsanada' : o.superseded ? 'Observación anterior' : o.sent ? 'En revisión' : 'Pendiente'}</Button>)}
    {observation && <Panel className="ui-stack"><h3>{observation.title}</h3><p>{observation.detail}</p><p>Rubro: {rubric[observation.rubric]?.[0]}</p><p>Registro: {observation.registered} · Vencimiento comunicado: {observation.deadline}</p>
      {correction && !observation.sent && !observation.resolved && !observation.superseded && <>
        <Textarea label="Corrección realizada (obligatoria)" disabled={!!observation.deadline && observation.deadline < today} value={draft[observation.id]?.correction ?? observation.correction} onChange={e => setDraft({ ...draft, [observation.id]: { correction: e.target.value, files: draft[observation.id]?.files ?? observation.files } })} />
        <Input label="Adjuntar versión corregida" type="file" accept="application/pdf,image/png,image/jpeg" disabled={busy || (!!observation.deadline && observation.deadline < today)} onChange={async e => {
          const file = e.target.files?.[0]; if (!file) return
          setBusy(true)
          try { const attachment = await readAttachment(file, Math.max(2, ...observation.files.map(file => file.version + 1))); setDraft(current => ({ ...current, [observation.id]: { correction: current[observation.id]?.correction ?? observation.correction, files: [...(current[observation.id]?.files ?? observation.files), attachment] } })) }
          catch (cause) { setMessage((cause as Error).message) } finally { setBusy(false) }
        }} />
        <Button disabled={busy || (!!observation.deadline && observation.deadline < today)} onClick={() => { save({ ...records, observations: records.observations.map(o => o.id === observation.id ? { ...o, ...draft[o.id] } : o) }); setDraft(current => { const next = { ...current }; delete next[observation.id]; return next }); setMessage('Borrador de correcciones guardado. Aún no se ha enviado.') }}>Guardar correcciones</Button>
        {observation.deadline && observation.deadline < today && <Notice tone="warning">El plazo comunicado ha vencido. Consulta a la comisión evaluadora.</Notice>}
      </>}
      <FileList files={draft[observation.id]?.files ?? observation.files} />
    </Panel>}
    {correction && pending.length > 0 && <><p className="ui-muted">Guarda las correcciones de cada observación antes de enviarlas. El plazo es de tres días hábiles según la comunicación de la comisión.</p>{Object.keys(draft).length > 0 && <Notice tone="warning">Hay correcciones sin guardar. Guarda cada observación modificada antes de enviar.</Notice>}<Button disabled={!canSend || busy} onClick={() => { if (!canSendCorrections(records, today, Object.keys(draft).length > 0)) return; const sent = new Date().toISOString(); save({ ...records, correctionSent: sent, observations: records.observations.map(o => !o.sent && !o.resolved && !o.superseded ? { ...o, sent } : o) }); setMessage('Subsanación enviada a revisión. Las observaciones se mantienen pendientes de verificación.') }}>Enviar subsanación</Button></>}
    {message && <Notice>{message}</Notice>}
  </Panel>
}

export type RecordStore = ReturnType<typeof useLocalState<Records>>

export function RecordDocuments({ teacherId, records, workspace }: { teacherId: string; records: Records; workspace: Workspace }) {
  const documents = allEvidence(workspace).filter(item => item.teacherId === teacherId)
  const merits = teacherId === 'D-001' && !records.presented ? records.merits : []
  return <Panel className="ui-stack" aria-label="Documentación del legajo seleccionado">
    <h2>Legajo del docente</h2>
    <p className="ui-muted">{teachers.find(t => t.id === teacherId)?.name} · {documents.length + merits.length} registros documentales</p>
    {documents.map(item => { const validation = latestValidation(workspace, item.id); return <details key={item.id}><summary>{item.title} · {rubric[item.rubricIndex][0]}</summary><p>{item.description}</p><p>{item.detail}</p><p className="ui-muted">{item.issuer} · {item.issued}</p><p>{validation ? `${validation.verdict}: ${validation.justification}` : 'Pendiente de validación'}</p><FileList key={item.file?.id} files={documentFiles(item)} />{item.previousFiles?.length ? <details><summary>Versiones anteriores</summary><FileList files={item.previousFiles} /></details> : null}</details> })}
    {merits.map(merit => <details key={merit.id}><summary>{merit.description} · {rubric[merit.rubric][0]}</summary><p>{merit.institution} · {merit.date}</p><FileList files={merit.files} /></details>)}
    {!documents.length && !merits.length && <EmptyState title="Sin documentación registrada">El docente todavía no tiene documentos disponibles en este legajo.</EmptyState>}
  </Panel>
}
export function TeacherRecords({ view, workspace, recordStore }: { view: RecordView; workspace: Workspace; recordStore: RecordStore }) {
  const { value: storedRecords, save, notice } = recordStore
  const records = observationsForRecords(storedRecords, workspace)
  return <div className="ui-stack page-sections">
    <Panel glass className="ui-stack"><p className="eyebrow">PORTAL DOCENTE · LEG-D-001</p><h2>Ana Torres Vásquez</h2><p className="ui-muted">Ingeniería de Sistemas · Facultad de Ingeniería Industrial · Asociado</p></Panel>
    {notice && <Notice tone="warning">{notice}</Notice>}
    {view === 'registro' && <MeritEditor records={records} save={save} />}
    {view === 'presentacion' && <Presentation records={records} save={save} />}
    {(view === 'estado' || view === 'subsanacion') && <>
      {allEvidence(workspace).filter(item => item.teacherId === 'D-001' && item.source === 'upload').map(item => {
        const validation = latestValidation(workspace, item.id)
        return <Panel className="ui-stack" key={item.id}><h2>{item.title} · v{item.file?.version}</h2><Badge>{validation?.verdict ?? 'Pendiente de revisión'}</Badge>{validation && <p>{validation.justification}</p>}<FileList key={item.file?.id} files={documentFiles(item)} /></Panel>
      })}
      {records.observations.some(o => !o.deadline && !o.sent && !o.resolved && !o.superseded) && <Notice tone="warning">La fecha de vencimiento aún no ha sido comunicada. Consulta a la comisión para habilitar el envío de correcciones.</Notice>}
      <Observations records={records} save={save} correction={view === 'subsanacion'} />
    </>}
  </div>
}

export function AssignedRecords({ workspace, recordStore }: { workspace: Workspace; recordStore: RecordStore }) {
  const { value: records } = recordStore
  const evidence = allEvidence(workspace)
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
    {teacher.id === 'D-001' && !records.presented && records.merits.filter(m => rubricIndex === -1 || m.rubric === rubricIndex).map(m => <Panel key={m.id} className="ui-stack"><h3>{m.description}</h3><p>{m.subitem} · {m.institution} · {m.date}</p><FileList files={m.files} /></Panel>)}
    {evidence.filter(item => item.teacherId === teacher.id && (rubricIndex === -1 || item.rubricIndex === rubricIndex)).map(item => <Panel className="ui-stack" key={item.id}><h3>{item.title}</h3><p>{item.description}</p><p className="ui-muted">{item.issuer} · {item.issued}</p><details><summary>Consultar documento y observaciones</summary><p>{item.detail}</p><FileList key={item.file?.id} files={documentFiles(item)} />{workspace.validations.filter(v => v.evidenceId === item.id).map(v => <p key={v.id}><Badge>{v.verdict}</Badge> {v.justification}</p>)}</details></Panel>)}
    {!evidence.some(item => item.teacherId === teacher.id && (rubricIndex === -1 || item.rubricIndex === rubricIndex)) && !(teacher.id === 'D-001' && records.merits.some(m => rubricIndex === -1 || m.rubric === rubricIndex)) && <EmptyState title="Sin documentación en este rubro">Selecciona otro rubro para continuar.</EmptyState>}
  </Panel>}</div>
}
