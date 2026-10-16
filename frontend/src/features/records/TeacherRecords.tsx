import { useState } from 'react'
import { Badge, Button, ButtonGroup, EmptyState, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { date, getEvidence, latestValidation, rubric, shortDate, verdictLabels } from '../evaluation/model'
import type { Teacher, Workspace } from '../evaluation/model'
import type { Process } from '../admin/model'
import { canSendCorrections, instructions, missingRubrics, presentationIssues, readAttachment, recordEditingAccess } from './model'
import type { Attachment, Merit, Records, RecordView } from './model'
import { childItems, getRecordItem, isMeritItem, resolveMeritItem, rootItems } from './items'
import { href } from '../../app/navigation'

export function FileList({ files }: { files: Attachment[] }) {
  const [preview, setPreview] = useState<Attachment | null>(null)
  return <div className="ui-stack">
    {files.map(file => <div className="dashboard-row" key={file.id}>
      <div>
        <strong>{file.name}</strong>
        <p className="ui-muted">Versión {file.version} · {shortDate(file.date.slice(0, 10))}</p>
      </div>
      <ButtonGroup label={`Acciones de ${file.name}`}>
        <Button variant="secondary" onClick={() => setPreview(file)}>Previsualizar</Button>
        <a className="ui-button ui-button--ghost" href={file.content} download={file.name}>Descargar</a>
      </ButtonGroup>
    </div>)}
    {preview && <Panel className="ui-stack" aria-label={`Vista previa de ${preview.name}`}>
      <div className="section-heading">
        <strong>{preview.name}
        </strong>
        <Button variant="ghost" onClick={() => setPreview(null)}>Cerrar vista previa</Button>
      </div>
      {preview.content.startsWith('data:image/') ? <img className="max-h-96 max-w-full object-contain" src={preview.content} alt={`Documento ${preview.name}`} /> : <object className="file-preview" data={preview.content} type="application/pdf" aria-label={preview.name}>
        <p>Descarga el archivo para visualizar este PDF. <a href={preview.content} download={preview.name}>Descargar documento</a>
        </p>
      </object>}
    </Panel>}
  </div>
}

type Draft = { editing: string | null; form: Omit<Merit, 'id' | 'rubric' | 'files'>; files: Attachment[] }
const blankDraft = (index: number): Draft => {
  const first = rootItems(index)[0]
  return { editing: null, form: { itemId: first.id, subitem: first.name, description: '', date: '', institution: '', quantity: '' }, files: [] }
}
function MeritEditor({ records, save, access }: { records: Records; save: (next: Records) => void; access: ReturnType<typeof recordEditingAccess> }) {
  const [index, setIndex] = useState(0)
  const [drafts, setDrafts] = useState<Record<number, Draft>>({})
  const draft = drafts[index] ?? blankDraft(index)
  const { editing, form, files } = draft
  const options = rootItems(index)
  const selectedItem = resolveMeritItem({ ...form, rubric: index })
  const parent = selectedItem?.parentId ? getRecordItem(selectedItem.parentId) : selectedItem
  const children = parent ? childItems(parent.id) : []
  const setDraft = (next: Draft) => setDrafts(current => ({ ...current, [index]: next }))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const [deleteId, setDeleteId] = useState('')
  function navigate(destination: number) { setIndex(destination); setMessage(''); setError(''); setDeleteId('') }
  return <>
    <Notice tone={access.allowed ? 'info' : 'warning'}>{access.reason}</Notice>
    {records.presented && <Notice>Tu presentación está registrada. Las actualizaciones de este legajo no sustituyen el contenido presentado. Para responder observaciones, utiliza <a href={href('subsanacion')}>Subsanaciones</a>.</Notice>}
    <Panel className="ui-stack" aria-labelledby="rubric-editor-title">
      <div className="section-heading">
        <h2 id="rubric-editor-title">Méritos y documentos</h2>
        <Badge>Rubro {index + 1} de 11</Badge>
      </div>
      <Select label="Seleccionar rubro" value={index} onChange={e => navigate(Number(e.target.value))}>{rubric.map(([name], i) => <option key={name} value={i}>{i + 1}. {name}
      </option>)}
      </Select>
      <Notice>{instructions[index]}
      </Notice>
      {access.allowed && index !== 4 && <form className="ui-stack" onSubmit={e => {
        e.preventDefault(); setError('')
        if (!isMeritItem(form.itemId, index)) { setError('Selecciona un ítem y, si tiene hijos, un subítem.'); return }
        if (!form.description.trim() || !form.institution.trim() || !form.date) { setError('Completa la descripción, institución y fecha.'); return }
        const merit: Merit = { ...form, description: form.description.trim(), institution: form.institution.trim(), id: editing ?? crypto.randomUUID(), rubric: index, files }
        try { save({ ...records, merits: [...records.merits.filter(m => m.id !== editing), merit] }) }
        catch (cause) { setError((cause as Error).message); return }
        setDraft(blankDraft(index)); setMessage('Mérito guardado. Puedes añadir otro mérito o continuar con el siguiente rubro.')
      }}>
        <fieldset className="m-0 min-w-0 border-0 p-0 ui-stack" disabled={reading}>
          <div className="grid gap-4 md:grid-cols-2">
            <Select label="Ítem" required value={parent?.id ?? ''} onChange={e => {
              const selected = options.find(option => option.id === e.target.value)
              if (selected) setDraft({ ...draft, form: { ...form, itemId: selected.id, subitem: selected.name } })
            }}><option value="">Seleccionar ítem</option>{options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
            </Select>
            {children.length > 0 && <Select label="Subítem" required value={selectedItem?.parentId ? selectedItem.id : ''} onChange={e => {
              const selected = children.find(child => child.id === e.target.value)
              setDraft({ ...draft, form: { ...form, itemId: selected?.id ?? parent?.id, subitem: selected?.name ?? parent?.name ?? '' } })
            }}><option value="">Seleccionar subítem</option>
              {children.map(child => <option key={child.id} value={child.id}>{child.name}</option>)}
            </Select>}
            <Input label="Fecha del mérito" type="date" required value={form.date} onInput={e => setDraft({ ...draft, form: { ...form, date: e.currentTarget.value } })} />
            <Input label="Institución o entidad emisora" required value={form.institution} onChange={e => setDraft({ ...draft, form: { ...form, institution: e.target.value } })} />
            <Input label="Duración, cantidad o nivel" hint="Horas, años de ejercicio, número de tesis o nivel de idioma, según corresponda." value={form.quantity} onChange={e => setDraft({ ...draft, form: { ...form, quantity: e.target.value } })} />
          </div>
          <Textarea label="Descripción del mérito" required value={form.description} onChange={e => setDraft({ ...draft, form: { ...form, description: e.target.value } })} />
          <Input label="Adjuntar o reemplazar evidencia" type="file" accept="application/pdf,image/png,image/jpeg" hint="PDF, PNG o JPG; máximo 2 MB por archivo. Cada reemplazo conserva la versión anterior." onChange={async e => {
            const file = e.target.files?.[0]; if (!file) return
            setReading(true); setError('')
            try { const attachment = await readAttachment(file, (files.at(-1)?.version ?? 0) + 1); setDraft({ ...draft, files: [...files, attachment] }) }
            catch (cause) { setError((cause as Error).message) } finally { setReading(false) }
          }} />
          <ButtonGroup label="Acciones del mérito">
            <Button type="submit">{editing ? 'Guardar cambios' : 'Guardar mérito'}
            </Button>
            <Button variant="ghost" onClick={() => { setDraft(blankDraft(index)); setMessage('Formulario limpiado.') }}>{editing ? 'Cancelar edición' : 'Limpiar formulario'}
            </Button>
          </ButtonGroup>
        </fieldset>
        <p className="ui-field__hint">Guarda cada mérito antes de salir de esta pantalla. Los campos pendientes se conservan al cambiar de rubro.</p>
      </form>}
      {reading && <Notice>Leyendo archivo…</Notice>}{error && <Notice tone="danger">{error}
      </Notice>}
      {access.allowed && <>
        <FileList files={files} />{files.length > 0 && <Button variant="danger" onClick={() => { setDraft({ ...draft, files: [] }); setMessage('Evidencia retirada del formulario. Guarda el mérito para aplicar el cambio.') }}>Retirar evidencia del mérito</Button>}
      </>}
      {message && <Notice tone="success">{message}
      </Notice>}
      <ButtonGroup label="Navegar por rubros">
        <Button variant="secondary" disabled={index === 0 || reading} onClick={() => navigate(index - 1)}>Anterior</Button>
        <Button variant="secondary" disabled={index === 10 || reading} onClick={() => navigate(index + 1)}>Siguiente</Button>
        <a className="ui-button ui-button--ghost" href={href('presentacion')}>Revisar presentación</a>
      </ButtonGroup>
    </Panel>
    <Panel className="ui-stack" aria-labelledby="saved-merits-title">
      <h2 id="saved-merits-title">Méritos registrados en este rubro</h2>
      {records.merits.filter(m => m.rubric === index).map(m => <Panel key={m.id} className="ui-stack">
        <div className="section-heading">
          <div>
            <h3>{m.description}
            </h3>
            <p className="ui-muted">{m.subitem} · {m.institution} · {shortDate(m.date)}
            </p>
          </div>{access.allowed && <ButtonGroup label={`Modificar ${m.description}`}>
            <Button variant="secondary" onClick={() => { setDraft({ editing: m.id, form: { ...m, itemId: resolveMeritItem(m)?.id }, files: m.files }); setMessage('Mérito abierto para edición.'); setError('') }}>Editar mérito</Button>
            <Button variant="danger" onClick={() => setDeleteId(m.id)}>Eliminar mérito</Button>
          </ButtonGroup>}
        </div>
        <FileList files={m.files} />{deleteId === m.id && <Notice tone="warning">
          <p>¿Eliminar este mérito y sus evidencias del borrador?</p>
          <ButtonGroup label="Confirmar eliminación">
            <Button variant="danger" disabled={!access.allowed} onClick={() => {
              try { save({ ...records, merits: records.merits.filter(item => item.id !== m.id) }) }
              catch (cause) { setError((cause as Error).message); return }
              if (editing === m.id) setDraft(blankDraft(index)); setDeleteId(''); setMessage('Mérito eliminado.')
            }}>Confirmar eliminación</Button>
            <Button variant="secondary" onClick={() => setDeleteId('')}>Cancelar</Button>
          </ButtonGroup>
        </Notice>}
      </Panel>)}
      {!records.merits.some(m => m.rubric === index) && <EmptyState title={index === 4 ? 'Pruebas a cargo de la comisión' : 'Sin méritos registrados'}>{index === 4 ? 'Los puntajes de clase magistral y entrevista aparecerán en los resultados de tu evaluación.' : 'Completa el formulario para agregar un antecedente.'}
      </EmptyState>}
    </Panel>
  </>
}

function Presentation({ records, save, teacher, processes }: { records: Records; save: (next: Records) => void; teacher: Teacher; processes: Process[] }) {
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const missing = missingRubrics(records)
  const [processId, setProcessId] = useState(records.processId ?? '')
  const process = processes.find(p => p.id === processId)
  const eligible = processes.filter(p => p.faculty === teacher.faculty && p.status === 'Abierta')
  const hasFiles = records.merits.some(m => m.files.length > 0)
  return <Panel className="ui-stack" aria-labelledby="presentation-title">
    <h2 id="presentation-title">Resumen de presentación</h2>
    <dl className="metadata-grid">
      <div>
        <dt>Docente</dt>
        <dd>{teacher.name}
        </dd>
      </div>
      <div>
        <dt>Facultad</dt>
        <dd>{teacher.faculty}
        </dd>
      </div>
      <div>
        <dt>Méritos registrados</dt>
        <dd>{records.merits.length}
        </dd>
      </div>
      <div>
        <dt>Evidencias adjuntas</dt>
        <dd>{records.merits.filter(m => m.files.length > 0).length}
        </dd>
      </div>
    </dl>
    {records.presented ? <>
      <Notice tone="success">Presentación registrada: {date(records.presented)}. Convocatoria {process?.code ?? records.processId}.</Notice>
      <a href={href('estado')}>Consultar seguimiento</a>
    </> : <>
      <Select label="Convocatoria de mi facultad" required value={processId} onChange={e => { setProcessId(e.target.value); setReviewed(false); setConfirmed(false) }}>
        <option value="">Seleccionar convocatoria</option>{eligible.map(p => <option value={p.id} key={p.id}>{p.code} · {p.type} · {p.start} a {p.end}
        </option>)}
      </Select>
      {!eligible.length && <Notice tone="warning">No hay convocatorias abiertas para tu facultad.</Notice>}
      <Button variant="secondary" onClick={() => setReviewed(true)}>Comprobar documentación</Button>
      {reviewed && <>
        <Notice tone={missing.length ? 'warning' : 'success'}>{missing.length ? 'Estos rubros aún no tienen evidencia. Comprueba cuáles corresponden a tu postulación; puedes presentar con faltantes si adjuntaste al menos un documento.' : 'Todos los rubros documentales tienen al menos una evidencia.'}
        </Notice>
        {missing.length > 0 && <ul className="list-disc pl-6">{missing.map(i => <li key={i}>{rubric[i][0]}
        </li>)}
        </ul>}
        <p className="ui-muted">La clase magistral y entrevista son registradas por la comisión. La recepción no implica aprobación de los méritos.</p>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />He revisado el resumen y confirmo la presentación de mi legajo.</label>
        <Button disabled={!confirmed || presentationIssues(records, processes, processId, teacher.faculty).length > 0} onClick={() => {
          try { save({ ...records, processId, presented: new Date().toISOString() }); setError('') }
          catch (cause) { setError((cause as Error).message) }
        }}>Confirmar presentación</Button>
        {error && <Notice tone="danger">{error}</Notice>}
        {!hasFiles && <Notice tone="warning">Adjunta al menos una evidencia antes de presentar el legajo.</Notice>}
      </>}
      <a href={href('registro')}>Volver a mis méritos</a>
    </>}
  </Panel>
}

function Observations({ records, save, correction, locked = false }: { records: Records; save: (next: Records) => void; correction: boolean; locked?: boolean }) {
  const [selected, setSelected] = useState(records.observations.find(o => !o.resolved)?.id ?? records.observations[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState<Record<string, { correction: string; files: Attachment[] }>>({})
  const observation = records.observations.find(o => o.id === selected)
  const pending = records.observations.filter(o => !o.sent && !o.resolved && !o.superseded)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
  const hasUnsavedChanges = Object.entries(draft).some(([id, value]) => {
    const saved = records.observations.find(o => o.id === id)
    return !!saved && (value.correction !== saved.correction || JSON.stringify(value.files) !== JSON.stringify(saved.files))
  })
  const canSend = canSendCorrections(records, today, hasUnsavedChanges)
  const readOnly = locked || !observation || !!observation.sent || !!observation.resolved || !!observation.superseded || !observation.deadline || observation.deadline < today
  const current = observation ? draft[observation.id] ?? observation : null
  return <Panel className="ui-stack" aria-labelledby="observations-title">
    <div className="section-heading">
      <h2 id="observations-title">{correction ? 'Corregir observaciones' : 'Estado y observaciones'}
      </h2>
      <Badge tone={records.presented ? 'info' : 'neutral'}>{records.observations.some(o => !o.resolved) ? 'Con observaciones' : records.presented ? 'Presentado' : 'Borrador'}
      </Badge>
    </div>
    {records.correctionSent && <Notice>Última subsanación enviada: {date(records.correctionSent)}. Cada observación muestra la decisión de la comisión.</Notice>}
    {records.observations.length === 0 && <EmptyState title="No tienes observaciones documentales">Las observaciones de la comisión aparecerán aquí cuando sean registradas.</EmptyState>}
    {rubric.map(([label], index) => {
      const observations = records.observations.filter(o => o.rubric === index)
      return observations.length > 0 && <fieldset className="observation-group" key={label}>
        <legend>{index + 1}. {label}</legend>
        <div className="ui-inline">{observations.map(o => <Button key={o.id} variant={selected === o.id ? 'primary' : 'secondary'} onClick={() => setSelected(o.id)} aria-pressed={selected === o.id}>
          {o.title} · {o.resolved ? 'Revisada' : o.sent ? 'Enviada · pendiente de revisión' : 'Pendiente'}
        </Button>)}</div>
      </fieldset>
    })}
    {observation && current && <Panel className="ui-stack">
      <p className="eyebrow">DOCUMENTO OBSERVADO</p>
      <h3>{observation.title}
      </h3>
      <p>{observation.detail}
      </p>
      <p>Rubro: {rubric[observation.rubric]?.[0]}
      </p>
      <p>Registro: {observation.registered} · Vencimiento comunicado: {observation.deadline || 'Por comunicar'}
      </p>
      {correction && !readOnly && <>
        <Textarea label="Respuesta a la observación" hint="Describe la aclaración o la corrección que presentas para este documento." required value={current.correction} onChange={e => setDraft({ ...draft, [observation.id]: { correction: e.target.value, files: current.files } })} />
        <Input label="Archivo de la respuesta" hint="Adjunta la versión que acompaña tu corrección." type="file" accept="application/pdf,image/png,image/jpeg" disabled={busy} onChange={async e => {
          const file = e.target.files?.[0]; if (!file) return
          setBusy(true); setError('')
          try { const attachment = await readAttachment(file, (current.files.at(-1)?.version ?? observation.evidenceVersion ?? 1) + 1); setDraft(v => ({ ...v, [observation.id]: { correction: v[observation.id]?.correction ?? observation.correction, files: [...(v[observation.id]?.files ?? observation.files), attachment] } })) }
          catch (cause) { setError((cause as Error).message) } finally { setBusy(false) }
        }} />
        <ButtonGroup label="Guardar respuesta">
          <Button disabled={busy} onClick={() => {
            try { save({ ...records, observations: records.observations.map(o => o.id === observation.id ? { ...o, correction: current.correction, files: current.files } : o) }) }
            catch (cause) { setError((cause as Error).message); return }
            setError(''); setMessage('Borrador de correcciones guardado. Aún no se ha enviado.')
          }}>Guardar correcciones</Button>
        </ButtonGroup>
      </>}
      {observation.correction && readOnly && <p>Respuesta: {observation.correction}
      </p>}
      {observation.deadline && observation.deadline < today && !observation.sent && !observation.resolved && <Notice tone="warning">El plazo comunicado ha vencido. Consulta a la comisión evaluadora.</Notice>}
      <FileList files={current.files} />
      {!correction && !observation.resolved && !observation.sent && <a href={href('subsanacion')}>Preparar subsanación</a>}
    </Panel>}
    {correction && pending.length > 0 && <>
      <p className="ui-muted">Guarda las correcciones de cada observación antes de enviarlas y revisa la fecha de vencimiento comunicada.</p>
      <Button disabled={locked || !canSend || busy} onClick={() => {
        const sent = new Date().toISOString()
        try { save({ ...records, correctionSent: sent, observations: records.observations.map(o => !o.resolved && !o.sent && !o.superseded ? { ...o, sent } : o) }) }
        catch (cause) { setError((cause as Error).message); return }
        setError(''); setDraft({}); setMessage('Subsanación enviada a la comisión para revisión.')
      }}>Enviar subsanación</Button>
    </>}
    {error && <Notice tone="danger">{error}
    </Notice>}{message && <Notice tone="success">{message}
    </Notice>}
  </Panel>
}

export type RecordStore = { value: Records; save: (next: Records) => void; notice: string }
export function TeacherRecords({ view, workspace, recordStore, teacher, processes, readOnly = false }: { view: RecordView; workspace: Workspace; recordStore: RecordStore; teacher: Teacher; processes: Process[]; readOnly?: boolean }) {
  const { value: records, save, notice } = recordStore
  const process = processes.find(item => item.id === records.processId)
  const editingAccess = recordEditingAccess(processes, teacher.faculty)
  return <div className="ui-stack page-sections">
    <Panel glass className="ui-stack">
      <p className="eyebrow">MI EXPEDIENTE · {teacher.id}
      </p>
      <h2>{teacher.name}
      </h2>
      <p className="ui-muted">Facultad de {teacher.faculty} · Departamento de {teacher.department} · {teacher.category}
      </p>
      <Badge tone={teacher.complete ? 'success' : records.presented ? 'info' : 'neutral'}>{teacher.complete ? 'Evaluación concluida' : records.presented ? 'Legajo presentado' : 'En preparación'}
      </Badge>
      {process && <dl className="metadata-grid">
        <div><dt>Convocatoria</dt><dd>{process.code} · {process.status}</dd></div>
        <div><dt>Período de convocatoria</dt><dd>{shortDate(process.start)} al {shortDate(process.end)}</dd></div>
      </dl>}
    </Panel>
    {notice && <Notice tone="warning">{notice}
    </Notice>}{readOnly && view !== 'registro' && <Notice>La convocatoria está cerrada. Puedes consultar tu expediente.</Notice>}
    {view === 'registro' && <MeritEditor records={records} save={save} access={editingAccess} />}
    {view === 'presentacion' && <Presentation records={records} save={save} teacher={teacher} processes={processes} />}
    {view === 'estado' && <Panel className="ui-stack">
      <h2>Historial del expediente</h2>
      <ol className="progress-list">
        <li>
          <Badge>Preparación</Badge>{records.merits.length} méritos registrados</li>{records.presented && <li>
            <Badge tone="info">Presentación</Badge>{date(records.presented)}
          </li>}{records.observations.map(o => <li key={o.id}>
            <Badge tone={o.resolved ? 'success' : 'warning'}>{o.resolved ? 'Revisada' : 'Observación'}
            </Badge>{o.title}
          </li>)}{teacher.evaluatedAt && <li>
            <Badge tone="success">Evaluación concluida</Badge>{date(teacher.evaluatedAt)}
          </li>}{workspace.publications?.[teacher.id] && <li>
            <Badge tone="success">Resultados publicados</Badge>
            <a href={href('resultados')}>Ver mis resultados</a>
          </li>}
      </ol>
    </Panel>}
    {(view === 'estado' || view === 'subsanacion') && <Observations records={records} save={save} correction={view === 'subsanacion'} locked={readOnly} />}
  </div>
}

export function AssignedRecords({ workspace, records, assigned }: { workspace: Workspace; records: Record<string, Records>; assigned: Teacher[] }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  const [rubricIndex, setRubricIndex] = useState(-1)
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const matches = assigned.filter(t => normalize(`${t.name} ${t.id}`).includes(normalize(query.trim())))
  const teacher = matches.find(t => t.id === selected)
  const docs = getEvidence(workspace).filter(item => item.teacherId === teacher?.id && (rubricIndex === -1 || item.rubricIndex === rubricIndex))
  return <div className="ui-stack page-sections">
    <Panel className="ui-stack">
      <div className="section-heading">
        <h2>Expedientes recibidos</h2>
        <Badge>{matches.length} legajos</Badge>
      </div>
      <Input label="Nombre o código del docente" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {matches.map(t => <div className="dashboard-row" key={t.id}>
        <div>
          <strong>{t.name}
          </strong>
          <p className="ui-muted">{t.id} · {t.category} · {records[t.id].merits.length} méritos</p>
        </div>
        <ButtonGroup label={`Abrir legajo de ${t.name}`}>
          <Button variant="secondary" onClick={() => { setSelected(t.id); setRubricIndex(-1) }}>Consultar documentos</Button>
          <a className="ui-button ui-button--primary" href={href('documentos', t.id)}>Abrir expediente</a>
        </ButtonGroup>
      </div>)}
      {!matches.length && <EmptyState title="Sin legajos para esta búsqueda">
        <p>Prueba con otro nombre. Solo aparecen los legajos presentados de tu departamento.</p>
        <Button variant="ghost" onClick={() => setQuery('')}>Limpiar búsqueda</Button>
      </EmptyState>}
    </Panel>{teacher && <Panel className="ui-stack">
      <div className="section-heading">
        <h2>{teacher.name}
        </h2>
        <Button variant="ghost" onClick={() => setSelected('')}>Cerrar consulta</Button>
      </div>
      <p>{teacher.faculty} · {teacher.process}
      </p>
      <Select label="Filtrar documentación por rubro" value={rubricIndex} onChange={e => setRubricIndex(Number(e.target.value))}>
        <option value={-1}>Todos los rubros</option>{rubric.map(([name], i) => <option value={i} key={name}>{name}
        </option>)}
      </Select>
      {docs.map(item => {
        const validation = latestValidation(workspace, item.id); return <Panel className="ui-stack" key={item.id}>
          <h3>{item.title}
          </h3>
          <p>{item.description}
          </p>
          <p className="ui-muted">{item.issuer} · {shortDate(item.issued)} · v{item.version ?? 1}
          </p>
          <Badge tone={validation?.verdict === 'aprobado' ? 'success' : 'warning'}>{validation ? verdictLabels[validation.verdict] : 'Pendiente de revisión'}
          </Badge>
          <details>
            <summary>Consultar documento y observaciones</summary>
            <p>{item.detail}
            </p>
            <p>{validation?.justification}
            </p>{item.content && <FileList files={[{ id: item.id, name: item.fileName ?? `${item.title}.pdf`, content: item.content, version: item.version ?? 1, date: item.issued }]} />}
          </details>
        </Panel>
      })}
      {!docs.length && <EmptyState title="Sin documentación en este rubro">Selecciona otro rubro para continuar.</EmptyState>}
    </Panel>}
  </div>
}
