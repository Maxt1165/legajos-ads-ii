import { useState } from 'react'
import { href } from '../../app/navigation'
import { AttachmentList } from '../../components/files/AttachmentList'
import { ActionLink, Badge, Button, ButtonGroup, EmptyState, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { rubric, shortDate } from '../evaluation/model'
import { childItems, getRecordItem, isMeritItem, resolveMeritItem, rootItems } from './items'
import type { Attachment, Merit, Records } from './model'
import { instructions, readAttachment, recordEditingAccess } from './model'

type Draft = { editing: string | null; form: Omit<Merit, 'id' | 'rubric' | 'files'>; files: Attachment[] }
const blankDraft = (index: number): Draft => {
  const first = rootItems(index)[0]
  return { editing: null, form: { itemId: first.id, subitem: first.name, description: '', date: '', institution: '', quantity: '' }, files: [] }
}
export function MeritEditor({ records, save, access }: { records: Records; save: (next: Records) => void; access: ReturnType<typeof recordEditingAccess> }) {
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
        if (!form.description.trim() || !form.institution.trim() || !form.date) { setError('Completa el título descriptivo, la institución y la fecha.'); return }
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
          <Textarea label="Título descriptivo del mérito" hint="Indica brevemente qué estás subiendo; usa el nombre del subrubro o ítem seleccionado." required value={form.description} onChange={e => setDraft({ ...draft, form: { ...form, description: e.target.value } })} />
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
        <AttachmentList files={files} />{files.length > 0 && <Button variant="danger" onClick={() => { setDraft({ ...draft, files: [] }); setMessage('Evidencia retirada del formulario. Guarda el mérito para aplicar el cambio.') }}>Retirar evidencia del mérito</Button>}
      </>}
      {message && <Notice tone="success">{message}
      </Notice>}
      <ButtonGroup label="Navegar por rubros">
        <Button variant="secondary" disabled={index === 0 || reading} onClick={() => navigate(index - 1)}>Anterior</Button>
        <Button variant="secondary" disabled={index === 10 || reading} onClick={() => navigate(index + 1)}>Siguiente</Button>
        <ActionLink variant="ghost" href={href('presentacion')}>Revisar presentación</ActionLink>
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
        <AttachmentList files={m.files} />{deleteId === m.id && <Notice tone="warning">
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

