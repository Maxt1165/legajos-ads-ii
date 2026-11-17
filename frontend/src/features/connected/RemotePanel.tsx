import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Api } from '../../api/client'
import type { Json, Resource, Row } from '../../api/resources'
import { Badge, Button, EmptyState, FormFeedback, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { date as formatDate, shortDate } from '../../lib/format'
import { definitions, rowLabel, serialize, statusLabel } from './schema'
import { meritDetails, specificData } from './meritDetails'
import type { Field } from './schema'

export function RemoteStatus({ loading, error, reload }: { loading: boolean; error?: string; reload: () => void }) {
  return <>{loading && <Notice>Cargando información…</Notice>}{error && <div className="ui-stack"><Notice tone="danger">{error}</Notice><Button variant="secondary" onClick={reload}>Reintentar</Button></div>}</>
}
export function Modal({ title, busy, close, children }: { title: string; busy: boolean; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close(); before?.focus() }
  }, [])
  return <dialog ref={ref} className="user-dialog" aria-labelledby={id} aria-busy={busy} onCancel={e => { e.preventDefault(); if (!busy) close() }}>
    <div className="ui-stack"><div className="panel-header-row"><h2 id={id}>{title}</h2><Button variant="ghost" disabled={busy} onClick={close}>Cerrar</Button></div>{children}</div>
  </dialog>
}
export function Action({ label, run, done, danger = false }: { label: string; run: () => Promise<unknown>; done?: () => void; danger?: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const lock = useRef(false)
  return <div className="ui-stack"><Button disabled={busy} variant={danger ? 'danger' : 'secondary'} onClick={async () => {
    if (lock.current) return
    lock.current = true; setBusy(true); setError(''); setMessage('')
    try { await run(); setMessage('Operación guardada.'); done?.() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar.') }
    finally { lock.current = false; setBusy(false) }
  }}>{busy ? 'Guardando…' : label}</Button><FormFeedback error={error} message={message} /></div>
}
const extraLabels: Record<string, string> = { puntaje_total: 'Puntaje total', cumple_minimo: 'Cumple el mínimo', fecha_inicio: 'Inicio', fecha_conclusion: 'Conclusión', recomendacion: 'Recomendación', estado_revision: 'Subsanación aprobada', fecha_hora: 'Fecha', operacion: 'Operación', usuario_id: 'Usuario', version_documento_id: 'Versión documental', puntajePorRubro: 'Puntajes por rubro', puntajeTotal: 'Puntaje total', cumpleMinimo: 'Cumple el mínimo', idInforme: 'Informe', idEvaluacion: 'Evaluación' }
export function DataDetails({ value }: { value: Json }) {
  if (value === null) return <span className="ui-muted">Sin registrar</span>
  if (typeof value !== 'object') return <span>{typeof value === 'boolean' ? value ? 'Sí' : 'No' : String(value)}</span>
  if (Array.isArray(value)) return value.length ? <ul className="ui-stack">{value.map((v, i) => <li key={i}><DataDetails value={v} /></li>)}</ul> : <span className="ui-muted">Sin registros</span>
  return <dl className="remote-details">{Object.entries(value).map(([k, v]) => <div key={k}><dt>{extraLabels[k] ?? k.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')}</dt><dd><DataDetails value={v} /></dd></div>)}</dl>
}
function initialValue(field: Field, row?: Row) {
  const value = row?.[field.key]
  if (value == null) return ''
  if (field.type === 'datetime-local') {
    const parsed = new Date(String(value))
    if (Number.isNaN(parsed.getTime())) return ''
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(parsed).replace(' ', 'T')
  }
  return String(value)
}
export type Choices = Partial<Record<Resource | 'usuarios', Row[]>>
function formatShortNumericDate(value: Json | undefined): string {
  if (!value) return ''
  const raw = String(value)
  const parsed = new Date(raw.includes('T') ? raw : `${raw}T12:00:00-05:00`)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Lima',
  }).format(parsed)
}
function formatComisionLabel(row: Row, choices: Choices): string {
  const dept = choices.departamentos?.find(d => d.id === row.id_departamento)
  const deptName = dept ? String(dept.abreviatura || dept.nombre || '') : ''
  const base = deptName ? `Comisión de ${deptName}` : `Comisión · #${row.id}`
  const dateText = formatShortNumericDate(row.fecha_instalacion)
  return dateText ? `${base} del ${dateText}` : base
}
function relationLabel(relation: Resource | 'usuarios', row: Row, choices: Choices): string {
  return relation === 'comisiones' ? formatComisionLabel(row, choices) : rowLabel(row)
}
export function Fields({ fields, draft, setDraft, choices, editing = false }: { fields: Field[]; draft: Record<string, string>; setDraft: (draft: Record<string, string>) => void; choices: Choices; editing?: boolean }) {
  return <div className="grid items-start gap-4 md:grid-cols-2">{fields.map(f => {
    const props = {
      label: f.label,
      value: draft[f.key] ?? '',
      required: !f.optional,
      disabled: editing && !!f.relation,
      onChange: (e: { target: { value: string } }) => {
        const next = { ...draft, [f.key]: e.target.value }
        if (f.key === 'id_convocatoria' && 'id_departamento' in draft) next.id_departamento = ''
        setDraft(next)
      },
    }
    let rows = f.relation ? choices[f.relation] ?? [] : []
    if (f.key === 'id_departamento' && choices.convocatorias) {
      const convocatoria = choices.convocatorias.find(r => r.id === Number(draft.id_convocatoria))
      rows = convocatoria ? rows.filter(r => r.id_facultad === convocatoria.id_facultad) : []
    }
    if (f.key === 'id_version_doc' && draft.id_registro_merito) rows = rows.filter(r => r.id_registro_merito === Number(draft.id_registro_merito))
    if (f.key === 'id_sub_rubro') rows = rows.filter(r => !(choices.items ?? []).some(i => i.id_sub_rubro === r.id))
    if ((f.key === 'id_sub_rubro' || f.key === 'id_item') && draft.id_postulacion) {
      const post = choices.postulaciones?.find(r => r.id === Number(draft.id_postulacion))
      const convocatoria = choices.convocatorias?.find(r => r.id === post?.id_convocatoria)
      const rubros = choices.rubros?.filter(r => r.id_tabla_calificacion === convocatoria?.id_tabla_calificacion) ?? []
      const subs = choices.subrubros?.filter(r => rubros.some(rb => rb.id === r.id_rubro)) ?? []
      rows = rows.filter(r => f.key === 'id_sub_rubro' ? subs.some(s => s.id === r.id) : subs.some(s => s.id === r.id_sub_rubro))
    }
    if (f.options || f.relation || f.type === 'boolean') return <Select key={f.key} {...props}>
      <option value="">{f.optional ? 'Sin seleccionar' : 'Selecciona una opción'}</option>
      {(f.relation ? rows.map(r => [String(r.id), relationLabel(f.relation!, r, choices)]) : f.options ?? [['true','Sí'],['false','No']]).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
    </Select>
    if (f.type === 'textarea') return <Textarea key={f.key} {...props} />
    return <Input key={f.key} {...props} type={f.type ?? 'text'} pattern={f.pattern} min={f.min} max={f.max} step={f.step ?? (f.type === 'number' ? '1' : undefined)} />
  })}</div>
}
export function Editor({ api, resource, row, choices, close, saved, allowDelete = false }: { api: Api; resource: Resource; row?: Row; choices: Choices; close: () => void; saved: () => void; allowDelete?: boolean }) {
  const definition = definitions[resource]
  const fields = definition.fields.filter(f => !(resource === 'observaciones' && !row && f.key === 'estado'))
  const [draft, setDraft] = useState(() => Object.fromEntries(fields.map(f => [f.key, initialValue(f, row)])))
  const [extra, setExtra] = useState<Record<string, string>>(() => Object.fromEntries(meritDetails.map(f => {
    const [group, name] = f.key.split('.')
    const data = row?.datos_especificos
    const value = data && typeof data === 'object' && !Array.isArray(data) ? data[group] : null
    return [f.key, value && typeof value === 'object' && !Array.isArray(value) && value[name] != null ? String(value[name]) : '']
  })))
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useState('')
  return <Modal title={`${row ? 'Editar' : 'Registrar'} ${definition.singular}`} busy={busy} close={close}>
    <form className="ui-stack" onSubmit={async e => {
      e.preventDefault(); if (lock.current) return
      lock.current = true; setBusy(true); setError('')
      try {
        const body = serialize(fields, draft, !!row)
        if (resource === 'convocatorias') {
          if (body.estado === '0' && body.fecha_cierre) throw new Error('Una convocatoria abierta debe tener la fecha de cierre vacía.')
          if (body.estado === '1' && !body.fecha_cierre) throw new Error('Una convocatoria cerrada requiere indicar la fecha de cierre.')
        }
        if (resource === 'presentaciones' && (!!body.id_item === !!body.id_sub_rubro)) throw new Error('Selecciona un ítem o un subrubro, exclusivamente.')
        if (resource === 'meritos') body.datos_especificos = specificData(extra, row?.datos_especificos)
        if (row) await api.update(resource, row.id, body); else await api.create(resource, body)
        saved()
      } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar.') }
      finally { lock.current = false; setBusy(false) }
    }}>
      <fieldset disabled={busy} className="user-form-fields ui-stack"><Fields fields={fields} draft={draft} setDraft={setDraft} choices={choices} editing={!!row} />
        {resource === 'meritos' && <details><summary>Datos para la calificación</summary><p>Completa solo las condiciones que acredita este mérito.</p><Fields fields={meritDetails} draft={extra} setDraft={setExtra} choices={{}} /></details>}
        <FormFeedback error={error} />
        <div className="panel-header-row">
          <div className="ui-inline">
            <Button type="submit">{busy ? 'Guardando…' : 'Guardar'}</Button>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
          </div>
          {row && (allowDelete || definition.remove) && !confirmDelete && (
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Eliminar {definition.singular}</Button>
          )}
        </div>
        {row && confirmDelete && (
          <div className="ui-notice ui-notice--danger ui-stack">
            <p>¿Confirmas la eliminación de {rowLabel(row)}? Esta acción no se puede deshacer.</p>
            <div className="ui-inline">
              <Button variant="danger" onClick={async () => {
                if (lock.current) return
                lock.current = true; setBusy(true); setError('')
                try { await api.remove(resource, row.id); saved() }
                catch (e) { setError(e instanceof Error ? e.message : 'No se pudo eliminar.') }
                finally { lock.current = false; setBusy(false) }
              }}>{busy ? 'Eliminando…' : 'Confirmar eliminación'}</Button>
              <Button variant="secondary" onClick={() => setConfirmDelete(false)}>Conservar registro</Button>
            </div>
          </div>
        )}
      </fieldset>
    </form>
  </Modal>
}
export function ResourcePanel({ api, resource, writable = false, review = false, onChanged }: { api: Api; resource: Resource; writable?: boolean; review?: boolean; onChanged?: () => void }) {
  const definition = definitions[resource]
  const load = useCallback(async () => {
    const relations = new Set(definition.fields.flatMap(f => f.relation ? [f.relation] : []))
    if (resource === 'presentaciones') for (const r of ['convocatorias','rubros','subrubros','items'] as const) relations.add(r)
    if (resource === 'miembros-comision' || resource === 'asignaciones-comision') relations.add('departamentos')
    const [rows, choices] = await Promise.all([api.all(resource), Promise.all([...relations].map(async r => [r, r === 'usuarios' ? (await api.usuarios()).map(u => ({ ...u } as Row)) : await api.all(r)] as const))])
    return { rows, choices: Object.fromEntries(choices) as Choices }
  }, [api, resource, definition])
  const remote = useApiRemote(api, load)
  const [editor, setEditor] = useState<Row | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (message && remote.data) heading.current?.focus() }, [message, remote.data])
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 4000)
    return () => window.clearTimeout(timer)
  }, [message])
  function changed() { setEditor(null); setDeleting(null); setMessage('Cambios guardados.'); api.invalidate(); onChanged?.() }
  return <Panel className="ui-stack"><h2 ref={heading} tabIndex={-1}>{definition.title}</h2>{definition.hint && <Notice>{definition.hint}</Notice>}
    <RemoteStatus {...remote} /><FormFeedback message={message} />
    {remote.data && <>
      <div className="ui-inline"><Button variant="secondary" onClick={remote.reload}>Actualizar {definition.title.toLowerCase()}</Button>
        {writable && definition.create && <Button onClick={() => { setMessage(''); setEditor('new') }}>+ Añadir {definition.singular}</Button>}</div>
      <Input label={`Buscar en ${definition.title.toLowerCase()}`} type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {!remote.data.rows.length && <EmptyState title="No hay registros">Los registros aparecerán aquí cuando se guarden.</EmptyState>}
      {remote.data.rows.filter(r => JSON.stringify(r).toLocaleLowerCase().includes(query.toLocaleLowerCase())).map(row => {
        const member = resource === 'miembros-comision' ? remote.data!.choices.usuarios?.find(u => u.id === row.id_usuario) : undefined
        const recordTitle = resource === 'convocatorias' && row.num_resolucion
          ? `Según ${String(row.num_resolucion)}`
          : resource === 'comisiones'
            ? formatComisionLabel(row, remote.data!.choices)
            : member
              ? String(member.nombre)
              : rowLabel(row)
        return <article key={row.id} className="remote-record ui-stack">
        <h3>{recordTitle}</h3>{statusLabel(resource, row) && <Badge>{statusLabel(resource, row)}</Badge>}
        <dl className="remote-details">{definition.fields
          .filter(f => !(statusLabel(resource, row) && (f.key === 'estado' || (resource === 'subsanaciones' && f.key === 'estado_revision'))))
          .map(f => <div key={f.key}><dt>{f.label}</dt><dd>{
            f.relation
              ? remote.data!.choices[f.relation]?.find(r => r.id === row[f.key])
                ? relationLabel(f.relation, remote.data!.choices[f.relation]!.find(r => r.id === row[f.key])!, remote.data!.choices)
                : row[f.key] == null ? 'Sin registrar' : `#${row[f.key]}`
              : f.options?.find(([v]) => v === String(row[f.key]))?.[1]
                ?? (f.type === 'datetime-local' && row[f.key] != null
                  ? formatDate(String(row[f.key]))
                  : f.type === 'date' && row[f.key] != null
                    ? shortDate(String(row[f.key]))
                    : <DataDetails value={row[f.key] ?? null} />)
          }</dd></div>)}</dl>
        {resource !== 'convocatorias' && resource !== 'comisiones' && resource !== 'miembros-comision' && <details><summary>Información completa</summary><DataDetails value={row} /></details>}
        <div className="ui-inline">
          {writable && definition.edit && <Button variant="secondary" onClick={() => setEditor(row)}>Editar {definition.singular}</Button>}
          {writable && definition.remove && <Button variant="danger" onClick={() => setDeleting(row)}>Eliminar {definition.singular}</Button>}
          {review && resource === 'subsanaciones' && !row.estado_revision && <Action label="Aprobar subsanación" run={() => api.update(resource, row.id, { estado_revision: true })} done={changed} />}
          {review && resource === 'informes' && !row.estado_publicacion && <Action label="Publicar informe" run={() => api.publicar(row.id)} done={changed} />}
        </div>
      </article>
      })}
      {editor && <Editor api={api} resource={resource} row={editor === 'new' ? undefined : editor} choices={remote.data.choices} close={() => setEditor(null)} saved={changed} />}
      {deleting && <DeleteDialog api={api} resource={resource} row={deleting} close={() => setDeleting(null)} saved={changed} />}
    </>}
  </Panel>
}
export function DeleteDialog({ api, resource, row, close, saved }: { api: Api; resource: Resource; row: Row; close: () => void; saved: () => void }) {
  const [busy, setBusy] = useState(false)
  return <Modal title="Eliminar registro" busy={busy} close={close}><p>Se eliminará {rowLabel(row)}. Esta acción no se puede deshacer.</p>
    <Action danger label="Confirmar eliminación" run={async () => { setBusy(true); try { await api.remove(resource, row.id) } finally { setBusy(false) } }} done={saved} />
  </Modal>
}
