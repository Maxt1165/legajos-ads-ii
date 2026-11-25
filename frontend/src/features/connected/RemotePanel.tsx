import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Api } from '../../api/client'
import type { Json, Resource, Row } from '../../api/resources'
import { Badge, Button, EmptyState, FormFeedback, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { date as formatDate, shortDate } from '../../lib/format'
import { commissionConflictError, definitions, rowLabel, serialize, sortComisionesDesc, sortConvocatoriasDesc, statusLabel, type Choices } from './schema'
export type { Choices }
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
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 4000)
    return () => window.clearTimeout(timer)
  }, [message])
  return <div className="ui-stack"><Button disabled={busy} variant={danger ? 'danger' : 'secondary'} onClick={async () => {
    if (lock.current) return
    lock.current = true; setBusy(true); setError(''); setMessage('')
    try { await run(); setMessage('Operación guardada.'); done?.() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar.') }
    finally { lock.current = false; setBusy(false) }
  }}>{busy ? 'Guardando…' : label}</Button><FormFeedback error={error} message={message} /></div>
}
const extraLabels: Record<string, string> = {
  puntaje_total: 'Puntaje total',
  cumple_minimo: 'Cumple el mínimo',
  fecha_inicio: 'Inicio',
  fecha_conclusion: 'Conclusión',
  recomendacion: 'Recomendación',
  estado_revision: 'Subsanación aprobada',
  fecha_hora: 'Fecha y hora',
  operacion: 'Operación',
  usuario_id: 'ID de usuario',
  usuario: 'Usuario',
  version_documento_id: 'Versión documental',
  puntajePorRubro: 'Puntajes por rubro',
  puntajeTotal: 'Puntaje total',
  cumpleMinimo: 'Cumple el mínimo',
  idInforme: 'Informe',
  idEvaluacion: 'Evaluación',
  fecha_emision: 'Fecha de emisión',
  fecha_publicacion: 'Fecha de publicación',
  estado_publicacion: 'Publicado',
  fecha_presentacion: 'Fecha de presentación',
  fecha_hora_presentacion: 'Fecha de presentación',
  fecha_hora_registro: 'Fecha de registro',
  fecha_evaluacion: 'Fecha de evaluación',
  cantidad_declarada: 'Cantidad declarada',
  cantidad_acreditada: 'Cantidad acreditada',
  puntaje_calculado: 'Puntaje propuesto',
  puntaje_asignado: 'Puntaje asignado',
  aplica_bonificacion: 'Aplica bonificación',
  observaciones: 'Observaciones',
  pendientes: 'Pendientes',
  desglose: 'Desglose',
}
function formatKeyLabel(key: string): string {
  if (extraLabels[key]) return extraLabels[key]
  const spaced = key.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim()
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key
}
function formatScalarValue(value: Exclude<Json, Json[] | { [key: string]: Json }>): string {
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return formatDate(value)
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return shortDate(value)
  }
  return String(value)
}
export function DataDetails({ value }: { value: Json }) {
  if (value === null) return <span className="ui-muted">Sin registrar</span>
  if (typeof value !== 'object') return <span>{formatScalarValue(value)}</span>
  if (Array.isArray(value)) return value.length ? <ul className="ui-stack">{value.map((v, i) => <li key={i}><DataDetails value={v} /></li>)}</ul> : <span className="ui-muted">Sin registros</span>
  const entries = Object.entries(value).filter(([, v]) => v !== null && v !== undefined && !(typeof v === 'string' && v.trim() === ''))
  if (!entries.length) return <span className="ui-muted">Sin datos adicionales</span>
  return <dl className="remote-details">{entries.map(([k, v]) => <div key={k}><dt>{formatKeyLabel(k)}</dt><dd><DataDetails value={v} /></dd></div>)}</dl>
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
  const conv = choices.convocatorias?.find(c => c.id === row.id_convocatoria)
  const convText = conv?.num_resolucion ? ` · ${String(conv.num_resolucion)}` : ''
  return `${base}${dateText ? ` del ${dateText}` : ''}${convText}`
}
export function relationLabel(relation: Resource | 'usuarios', row: Row, choices: Choices): string {
  if (relation === 'comisiones') return formatComisionLabel(row, choices)
  if (relation === 'legajos') {
    const teacher = choices.docentes?.find(d => d.id === row.id_docente)
    return teacher ? `Legajo de ${String(teacher.nombres)} ${String(teacher.apellidos)}` : `Legajo · ${formatShortNumericDate(row.fecha_apertura) || `#${row.id}`}`
  }
  if (relation === 'postulaciones') {
    const legajo = choices.legajos?.find(l => l.id === row.id_legajo)
    const teacher = legajo ? choices.docentes?.find(d => d.id === legajo.id_docente) : undefined
    const teacherText = teacher ? `${String(teacher.nombres)} ${String(teacher.apellidos)} · ` : ''
    const typeText = row.categoria_solicitada ? `Promoción (${String(row.categoria_solicitada)})` : 'Ratificación'
    return `${teacherText}${typeText}`
  }
  if (relation === 'presentaciones') {
    const merit = choices.meritos?.find(m => m.id === row.id_registro_merito)
    return merit ? `${String(merit.descripcion)} (Cant.: ${String(row.cantidad_declarada)})` : rowLabel(row)
  }
  if (relation === 'asignaciones-comision') {
    const post = choices.postulaciones?.find(p => p.id === row.id_postulacion)
    return post ? relationLabel('postulaciones', post, choices) : `Postulación #${row.id_postulacion}`
  }
  if (relation === 'evaluaciones') {
    const assign = choices['asignaciones-comision']?.find(a => a.id === row.id_comision_asignada)
    return assign ? `Evaluación · ${relationLabel('asignaciones-comision', assign, choices)}` : `Evaluación · #${row.id}`
  }
  if (relation === 'validaciones') {
    const pres = choices.presentaciones?.find(p => p.id === row.id_presentacion_m)
    return pres ? `Validación · ${relationLabel('presentaciones', pres, choices)}` : rowLabel(row)
  }
  if (relation === 'observaciones') {
    const val = choices.validaciones?.find(v => v.id === row.id_validacion)
    const pres = val ? choices.presentaciones?.find(p => p.id === val.id_presentacion_m) : undefined
    const merit = pres ? choices.meritos?.find(m => m.id === pres.id_registro_merito) : undefined
    return merit ? `${String(merit.descripcion)}: ${String(row.justificacion)}` : String(row.justificacion || rowLabel(row))
  }
  return rowLabel(row)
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
        if (f.key === 'id_postulacion') {
          if ('id_comision' in draft) next.id_comision = ''
          if ('id_registro_merito' in draft) next.id_registro_merito = ''
          if ('id_version_doc' in draft) next.id_version_doc = ''
          if ('id_sub_rubro' in draft) next.id_sub_rubro = ''
          if ('id_item' in draft) next.id_item = ''
        }
        if (f.key === 'id_registro_merito' && 'id_version_doc' in draft) next.id_version_doc = ''
        if (f.key === 'id_sub_rubro' && e.target.value && 'id_item' in draft) next.id_item = ''
        if (f.key === 'id_item' && e.target.value && 'id_sub_rubro' in draft) next.id_sub_rubro = ''
        if (f.key === 'id_observacion_documental' && 'id_version_documento' in draft) next.id_version_documento = ''
        setDraft(next)
      },
    }
    let rows = f.relation ? choices[f.relation] ?? [] : []
    if (!editing && f.relation === 'usuarios') {
      rows = rows.filter(r => !r.es_administrador && r.rol !== 'Administrador')
    }
    if (f.relation === 'convocatorias') rows = sortConvocatoriasDesc(rows)
    if (f.relation === 'comisiones') rows = sortComisionesDesc(rows, choices.convocatorias)
    if (!editing && f.key === 'id_convocatoria' && 'id_legajo' in draft) {
      rows = rows.filter(r => String(r.estado) === '0' && (!r.fecha_cierre || new Date(String(r.fecha_cierre)).getTime() >= Date.now()))
    }
    if (f.key === 'id_departamento' && choices.convocatorias) {
      const convocatoria = choices.convocatorias.find(r => r.id === Number(draft.id_convocatoria))
      rows = convocatoria ? rows.filter(r => r.id_facultad === convocatoria.id_facultad) : []
    }
    if (!editing && f.key === 'id_postulacion' && 'id_comision' in draft) {
      rows = rows.filter(r => {
        const conv = choices.convocatorias?.find(c => Number(c.id) === Number(r.id_convocatoria))
        const alreadyAssigned = (choices['asignaciones-comision'] ?? []).some(a => Number(a.id_postulacion) === Number(r.id))
        return (!conv || String(conv.estado) === '0') && !alreadyAssigned
      })
    }
    if (f.key === 'id_comision' && 'id_postulacion' in draft && choices.postulaciones) {
      const post = choices.postulaciones.find(r => r.id === Number(draft.id_postulacion))
      rows = post ? rows.filter(r => r.id_convocatoria === post.id_convocatoria) : []
    }
    if (f.key === 'id_registro_merito' && 'id_postulacion' in draft && choices.postulaciones) {
      const post = choices.postulaciones.find(r => r.id === Number(draft.id_postulacion))
      if (post) rows = rows.filter(r => r.id_legajo === post.id_legajo)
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
    if (!editing && f.key === 'id_validacion') {
      rows = rows.filter(r => r.decision != null)
    }
    if (!editing && f.key === 'id_observacion_documental') {
      rows = rows.filter(r => !r.estado)
    }
    if (f.key === 'id_version_documento' && draft.id_observacion_documental) {
      const obs = choices.observaciones?.find(o => o.id === Number(draft.id_observacion_documental))
      const val = obs ? choices.validaciones?.find(v => v.id === obs.id_validacion) : undefined
      const pres = val ? choices.presentaciones?.find(p => p.id === val.id_presentacion_m) : undefined
      if (pres) rows = rows.filter(r => r.id_registro_merito === pres.id_registro_merito)
    }
    if (f.options || f.relation || f.type === 'boolean') {
      const selectOptions = f.relation
        ? rows.map(r => [String(r.id), relationLabel(f.relation!, r, choices)])
        : f.options
          ? (editing && draft[f.key] && !f.options.some(([v]) => v === draft[f.key])
              ? [[draft[f.key], draft[f.key]], ...f.options]
              : f.options)
          : [['true', 'Sí'], ['false', 'No']]
      return <Select key={f.key} {...props}>
        <option value="">{f.optional ? 'Sin seleccionar' : 'Selecciona una opción'}</option>
        {selectOptions.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </Select>
    }
    if (f.type === 'textarea') return <Textarea key={f.key} {...props} />
    const minStamp = !editing && f.key === 'fecha_limite'
      ? new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
      : undefined
    return <Input key={f.key} {...props} type={f.type ?? 'text'} pattern={f.pattern} min={f.min ?? minStamp} max={f.max} step={f.step ?? (f.type === 'number' ? '1' : undefined)} hint={f.hint} />
  })}</div>
}
export function Editor({ api, resource, row, choices, close, saved, allowDelete = false }: { api: Api; resource: Resource; row?: Row; choices: Choices; close: () => void; saved: () => void; allowDelete?: boolean }) {
  const definition = definitions[resource]
  const fields = definition.fields.filter(f => !(resource === 'observaciones' && !row && f.key === 'estado'))
  const [draft, setDraft] = useState(() => Object.fromEntries(fields.map(f => [f.key, initialValue(f, row)])))
  const [facultyId, setFacultyId] = useState(() => {
    if (resource !== 'comisiones' || !row) return ''
    const conv = choices.convocatorias?.find(c => c.id === row.id_convocatoria)
    return conv?.id_facultad != null ? String(conv.id_facultad) : ''
  })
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
  const conflictError = commissionConflictError(resource, draft, choices, !!row)
  return <Modal title={`${row ? 'Editar' : 'Registrar'} ${definition.singular}`} busy={busy} close={close}>
    <form className="ui-stack" onSubmit={async e => {
      e.preventDefault(); if (lock.current) return
      lock.current = true; setBusy(true); setError('')
      try {
        if (conflictError) throw new Error(conflictError)
        const body = serialize(fields, draft, !!row)
        if (resource === 'convocatorias') {
          if (body.estado === '0' && body.fecha_cierre) throw new Error('Una convocatoria abierta debe tener la fecha de cierre vacía.')
          if (body.estado === '1' && !body.fecha_cierre) throw new Error('Una convocatoria cerrada requiere indicar la fecha de cierre.')
          if (body.fecha_cierre && body.fecha_apertura && String(body.fecha_cierre) <= String(body.fecha_apertura)) {
            throw new Error('La fecha de cierre debe ser posterior a la fecha de apertura.')
          }
        }
        if (resource === 'miembros-comision' && body.fecha_termino && body.fecha_incorporacion && String(body.fecha_termino) <= String(body.fecha_incorporacion)) {
          throw new Error('La fecha de término debe ser posterior a la fecha de incorporación.')
        }
        if (resource === 'presentaciones' && (!!body.id_item === !!body.id_sub_rubro)) throw new Error('Selecciona un ítem o un subrubro, exclusivamente.')
        if (resource === 'meritos') body.datos_especificos = specificData(extra, row?.datos_especificos)
        if (row) await api.update(resource, row.id, body); else await api.create(resource, body)
        saved()
      } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar.') }
      finally { lock.current = false; setBusy(false) }
    }}>
      <fieldset disabled={busy} className="user-form-fields ui-stack">
        {resource === 'comisiones' && (
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Select
              label="Facultad"
              required={!row}
              disabled={!!row}
              value={facultyId}
              onChange={e => {
                setFacultyId(e.target.value)
                setDraft({ ...draft, id_convocatoria: '', id_departamento: '' })
              }}
            >
              <option value="">Selecciona una facultad</option>
              {(choices.facultades ?? []).map(f => (
                <option key={f.id} value={String(f.id)}>{relationLabel('facultades', f, choices)}</option>
              ))}
            </Select>
            <Select
              label="Convocatoria"
              required
              disabled={!!row || !facultyId}
              value={draft.id_convocatoria ?? ''}
              onChange={e => setDraft({ ...draft, id_convocatoria: e.target.value, id_departamento: '' })}
            >
              <option value="">{facultyId ? 'Selecciona una convocatoria activa' : 'Elige primero una facultad'}</option>
              {sortConvocatoriasDesc((choices.convocatorias ?? [])
                .filter(c => row ? c.id === row.id_convocatoria : (String(c.estado) === '0' && Number(c.id_facultad) === Number(facultyId))))
                .map(c => (
                  <option key={c.id} value={String(c.id)}>{relationLabel('convocatorias', c, choices)}</option>
                ))}
            </Select>
          </div>
        )}
        <Fields fields={resource === 'comisiones' ? fields.filter(f => f.key !== 'id_convocatoria') : fields} draft={draft} setDraft={setDraft} choices={choices} editing={!!row} />
        {resource === 'meritos' && <details><summary>Datos para la calificación</summary><p>Completa solo las condiciones que acredita este mérito.</p><Fields fields={meritDetails} draft={extra} setDraft={setExtra} choices={{}} /></details>}
        {conflictError && <Notice tone="danger">{conflictError}</Notice>}
        <FormFeedback error={error} />
        <div className="panel-header-row">
          <div className="ui-inline">
            <Button type="submit" disabled={!!conflictError}>{busy ? 'Guardando…' : 'Guardar'}</Button>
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
    if (resource === 'comisiones') relations.add('facultades')
    if (resource === 'miembros-comision') for (const r of ['departamentos','convocatorias','postulaciones','legajos'] as const) relations.add(r)
    if (resource === 'asignaciones-comision') for (const r of ['departamentos','convocatorias','legajos','docentes','miembros-comision','usuarios','asignaciones-comision'] as const) relations.add(r)
    if (resource === 'postulaciones') relations.add('docentes')
    if (resource === 'evaluaciones') for (const r of ['postulaciones','convocatorias','legajos','docentes','comisiones','departamentos'] as const) relations.add(r)
    if (resource === 'evaluaciones-merito' || resource === 'validaciones') relations.add('meritos')
    if (resource === 'observaciones') for (const r of ['presentaciones','meritos'] as const) relations.add(r)
    if (resource === 'subsanaciones') for (const r of ['validaciones','presentaciones','meritos'] as const) relations.add(r)
    const [rows, choices] = await Promise.all([api.all(resource), Promise.all([...relations].map(async r => [r, r === 'usuarios' ? (await api.usuarios().catch(() => [])).map(u => ({ ...u } as Row)) : await api.all(r).catch(() => [])] as const))])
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
  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2 ref={heading} tabIndex={-1}>{definition.title}</h2>
      <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label={`Recargar ${definition.title.toLowerCase()}`} title={`Recargar ${definition.title.toLowerCase()}`} onClick={remote.reload}>
        <span aria-hidden="true">↻</span>
      </Button>
    </div>
    {definition.hint && <Notice>{definition.hint}</Notice>}
    <RemoteStatus {...remote} /><FormFeedback message={message} />
    {remote.data && <>
      {writable && definition.create && <div className="ui-inline"><Button onClick={() => { setMessage(''); setEditor('new') }}>+ Añadir {definition.singular}</Button></div>}
      <Input label={`Buscar en ${definition.title.toLowerCase()}`} type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {!remote.data.rows.length && <EmptyState title="No hay registros">Los registros aparecerán aquí cuando se guarden.</EmptyState>}
      {(resource === 'convocatorias' ? sortConvocatoriasDesc(remote.data.rows) : remote.data.rows)
        .filter(r => JSON.stringify(r).toLocaleLowerCase().includes(query.toLocaleLowerCase())).map(row => {
        const choices = remote.data!.choices
        const member = resource === 'miembros-comision' ? choices.usuarios?.find(u => u.id === row.id_usuario) : undefined
        const recordTitle = resource === 'convocatorias' && row.num_resolucion
          ? `Según ${String(row.num_resolucion)}`
          : resource === 'comisiones'
            ? formatComisionLabel(row, choices)
            : member
              ? String(member.nombre)
              : (['legajos', 'postulaciones', 'presentaciones', 'asignaciones-comision', 'evaluaciones', 'validaciones', 'observaciones'] as Resource[]).includes(resource)
                ? relationLabel(resource, row, choices)
                : rowLabel(row)
        const hasSpecificData = resource === 'meritos' && row.datos_especificos && typeof row.datos_especificos === 'object' && !Array.isArray(row.datos_especificos) && Object.keys(row.datos_especificos).length > 0
        return <article key={row.id} className="remote-record ui-stack">
        <div className="panel-header-row"><h3>{recordTitle}</h3>{statusLabel(resource, row) && <Badge tone={row.estado === '2' || row.decision === false ? 'danger' : row.estado === '0' || row.decision === true || row.estado_revision || row.estado_publicacion ? 'success' : 'info'}>{statusLabel(resource, row)}</Badge>}</div>
        <dl className="remote-details">{definition.fields
          .filter(f => {
            if (statusLabel(resource, row) && (f.key === 'estado' || f.key === 'decision' || f.key === 'estado_revision' || f.key === 'estado_publicacion')) return false
            if (resource === 'convocatorias' && f.key === 'num_resolucion' && row.num_resolucion) return false
            if (resource === 'meritos' && f.key === 'descripcion') return false
            if (resource === 'miembros-comision' && f.key === 'id_usuario' && member) return false
            return true
          })
          .map(f => <div key={f.key}><dt>{f.label}</dt><dd>{
            f.relation
              ? choices[f.relation]?.find(r => r.id === row[f.key])
                ? relationLabel(f.relation, choices[f.relation]!.find(r => r.id === row[f.key])!, choices)
                : row[f.key] == null ? 'Sin registrar' : `#${row[f.key]}`
              : f.options?.find(([v]) => v === String(row[f.key]))?.[1]
                ?? (f.type === 'datetime-local' && row[f.key] != null
                  ? formatDate(String(row[f.key]))
                  : f.type === 'date' && row[f.key] != null
                    ? shortDate(String(row[f.key]))
                    : <DataDetails value={row[f.key] ?? null} />)
          }</dd></div>)}</dl>
        {hasSpecificData && <details><summary>Condiciones acreditadas</summary><DataDetails value={row.datos_especificos!} /></details>}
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
