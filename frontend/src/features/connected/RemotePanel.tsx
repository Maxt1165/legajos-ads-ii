import { Fragment, useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Api } from '../../api/client'
import type { Catalogo, Json, Resource, Row } from '../../api/resources'
import { Badge, Button, EmptyState, FormFeedback, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { date as formatDate, shortDate } from '../../lib/format'
import { commissionConflictError, definitions, rowLabel, serialize, sortComisionesDesc, sortConvocatoriasDesc, statusLabel, type Choices } from './schema'
export type { Choices }
import { buildSpecificData, COMMISSION_RUBRO, emptyPick, extraFromData, extractInstructions, meritFieldsFor, meritSpecificError, pickActiveTable, readClasificacion, resolveInitial } from './meritForm'
import type { Picked } from './meritForm'
import type { Field } from './schema'
import { emptyOrgSelection, emptyRubricSelection, matchesOrg, matchesRubric, orgScope, rubricScope } from './cascade.ts'
import type { OrgSelection, RubricSelection } from './cascade.ts'
import { OrgFilters, RubricFilters } from './CascadeFilters.tsx'
import { formatComisionLabel, relationLabel } from './relationLabel'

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
  return <dialog ref={ref} className="user-dialog" aria-labelledby={id} aria-busy={busy} onCancel={e => { if (e.target !== ref.current) return; e.preventDefault(); if (!busy) close() }}>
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
export function Fields({ fields, draft, setDraft, choices, editing = false, orgFilter, presetValues }: { fields: Field[]; draft: Record<string, string>; setDraft: (draft: Record<string, string>) => void; choices: Choices; editing?: boolean; orgFilter?: { facultad: string; departamento: string }; presetValues?: Record<string, string> }) {
  const [facultyFilter, setFacultyFilter] = useState(() => {
    const dept = choices.departamentos?.find(d => String(d.id) === draft.id_departamento)
    return dept ? String(dept.id_facultad ?? '') : ''
  })
  const [rubroFilter, setRubroFilter] = useState(() => {
    const sub = choices.subrubros?.find(s => String(s.id) === draft.id_sub_rubro)
    return sub ? String(sub.id_rubro ?? '') : ''
  })
  const [nowStamp] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16))
  return <div className="grid items-start gap-4 md:grid-cols-2">{fields.map(f => {
    const props = {
      label: f.label,
      value: draft[f.key] ?? '',
      required: !f.optional,
      disabled: (editing && !!f.relation) || Boolean(presetValues && f.key in presetValues),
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
      const legajo = choices.legajos?.find(l => Number(l.id) === Number(draft.id_legajo))
      const docente = legajo ? choices.docentes?.find(d => Number(d.id) === Number(legajo.id_docente)) : undefined
      const dept = docente ? choices.departamentos?.find(dep => Number(dep.id) === Number(docente.id_departamento)) : undefined
      rows = rows.filter(r =>
        String(r.estado) === '0' &&
        (!r.fecha_cierre || new Date(String(r.fecha_cierre)).getTime() >= Date.now()) &&
        (dept?.id_facultad == null || Number(r.id_facultad) === Number(dept.id_facultad)),
      )
    }
    if (f.key === 'id_departamento' && choices.convocatorias) {
      const convocatoria = choices.convocatorias.find(r => r.id === Number(draft.id_convocatoria))
      rows = convocatoria ? rows.filter(r => r.id_facultad === convocatoria.id_facultad) : []
    }
    if (!editing && f.key === 'id_postulacion' && 'id_comision' in draft) {
      rows = rows.filter(r => {
        const conv = choices.convocatorias?.find(c => Number(c.id) === Number(r.id_convocatoria))
        const alreadyAssigned = (choices['asignaciones-comision'] ?? []).some(a => Number(a.id_postulacion) === Number(r.id))
        if ((conv && String(conv.estado) !== '0') || alreadyAssigned) return false
        if (orgFilter?.facultad || orgFilter?.departamento) {
          const legajo = choices.legajos?.find(l => Number(l.id) === Number(r.id_legajo))
          const docente = legajo ? choices.docentes?.find(d => Number(d.id) === Number(legajo.id_docente)) : undefined
          const dept = docente ? choices.departamentos?.find(dep => Number(dep.id) === Number(docente.id_departamento)) : undefined
          if (orgFilter.departamento && (!docente || Number(docente.id_departamento) !== Number(orgFilter.departamento))) return false
          if (orgFilter.facultad && (!dept || Number(dept.id_facultad) !== Number(orgFilter.facultad))) return false
        }
        return true
      })
    }
    if (f.key === 'id_comision' && 'id_postulacion' in draft && choices.postulaciones) {
      const post = choices.postulaciones.find(r => r.id === Number(draft.id_postulacion))
      const legajo = post ? choices.legajos?.find(l => Number(l.id) === Number(post.id_legajo)) : undefined
      const docente = legajo ? choices.docentes?.find(d => Number(d.id) === Number(legajo.id_docente)) : undefined
      rows = post
        ? rows.filter(r => {
            if (Number(r.id_convocatoria) !== Number(post.id_convocatoria)) return false
            if (docente && Number(r.id_departamento) !== Number(docente.id_departamento)) return false
            if (orgFilter?.departamento && Number(r.id_departamento) !== Number(orgFilter.departamento)) return false
            if (orgFilter?.facultad) {
              const dept = choices.departamentos?.find(dep => Number(dep.id) === Number(r.id_departamento))
              if (!dept || Number(dept.id_facultad) !== Number(orgFilter.facultad)) return false
            }
            return true
          })
        : []
    }
    if (f.key === 'id_registro_merito' && 'id_postulacion' in draft && choices.postulaciones) {
      const post = choices.postulaciones.find(r => r.id === Number(draft.id_postulacion))
      if (post) {
        const alreadyPresented = new Set((choices.presentaciones ?? []).filter(p => p.id_postulacion === post.id).map(p => p.id_registro_merito))
        rows = rows.filter(r => r.id_legajo === post.id_legajo && !alreadyPresented.has(r.id))
      }
    }
    if (f.key === 'id_version_doc' && draft.id_registro_merito) rows = rows.filter(r => r.id_registro_merito === Number(draft.id_registro_merito))
    if (f.key === 'id_sub_rubro' && 'id_item' in draft) rows = rows.filter(r => !(choices.items ?? []).some(i => i.id_sub_rubro === r.id))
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
    if (f.key === 'id_departamento' && facultyFilter && !('id_convocatoria' in draft)) rows = rows.filter(r => String(r.id_facultad) === facultyFilter)
    if (f.key === 'id_sub_rubro' && rubroFilter) rows = rows.filter(r => String(r.id_rubro) === rubroFilter)
    if (f.key === 'id_item' && draft.id_sub_rubro) rows = rows.filter(r => String(r.id_sub_rubro) === draft.id_sub_rubro)
    let control: ReactNode
    if (f.options || f.relation || f.type === 'boolean') {
      const selectOptions = f.relation
        ? rows.map(r => [String(r.id), relationLabel(f.relation!, r, choices)])
        : f.options
          ? (editing && draft[f.key] && !f.options.some(([v]) => v === draft[f.key])
              ? [[draft[f.key], draft[f.key]], ...f.options]
              : f.options)
          : [['true', 'Sí'], ['false', 'No']]
      control = <Select {...props}>
        <option value="">{f.optional ? 'Sin seleccionar' : 'Selecciona una opción'}</option>
        {selectOptions.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </Select>
    } else if (f.type === 'textarea') {
      control = <Textarea {...props} />
    } else {
      const minStamp = !editing && f.key === 'fecha_limite' ? nowStamp : undefined
      control = <Input {...props} type={f.type ?? 'text'} pattern={f.pattern} min={f.min ?? minStamp} max={f.max} step={f.step ?? (f.type === 'number' ? '1' : undefined)} hint={f.hint} />
    }
    let cascade: ReactNode = null
    if (f.key === 'id_departamento' && !('id_convocatoria' in draft) && (choices.facultades?.length ?? 0) > 0) {
      cascade = <Select label="Facultad" value={facultyFilter} disabled={editing} onChange={e => { setFacultyFilter(e.target.value); setDraft({ ...draft, id_departamento: '' }) }}>
        <option value="">Selecciona una facultad</option>
        {choices.facultades!.map(r => <option key={r.id} value={r.id}>{rowLabel(r)}</option>)}
      </Select>
    } else if (f.key === 'id_sub_rubro' && !draft.id_postulacion && (choices.rubros?.length ?? 0) > 0) {
      cascade = <Select label="Rubro" value={rubroFilter} disabled={editing} onChange={e => { setRubroFilter(e.target.value); setDraft({ ...draft, id_sub_rubro: '', id_item: '' }) }}>
        <option value="">Selecciona un rubro</option>
        {choices.rubros!.map(r => <option key={r.id} value={r.id}>{relationLabel('rubros', r, choices)}</option>)}
      </Select>
    }
    return <Fragment key={f.key}>{cascade}{control}</Fragment>
  })}</div>
}
function formatLegajoLabel(legajo: Row | undefined): string {
  if (!legajo) return ''
  return `Legajo #${legajo.id}${legajo.fecha_apertura ? ` · Apertura: ${shortDate(String(legajo.fecha_apertura))}` : ''}`
}

function allowedPromotionCategories(currentCategory: unknown): Array<[string, string]> {
  const cat = String(currentCategory ?? '').toUpperCase()
  if (cat === 'AUXILIAR') return [['ASOCIADO', 'ASOCIADO']]
  if (cat === 'ASOCIADO') return [['PRINCIPAL', 'PRINCIPAL']]
  if (cat === 'PRINCIPAL') return []
  return [['ASOCIADO', 'ASOCIADO'], ['PRINCIPAL', 'PRINCIPAL']]
}

export function Editor({ api, resource, row, choices, close, saved, allowDelete = false, presetValues }: { api: Api; resource: Resource; row?: Row; choices: Choices; close: () => void; saved: () => void; allowDelete?: boolean; presetValues?: Record<string, string> }) {
  const definition = definitions[resource]
  const fields = definition.fields.filter(f =>
    !(resource === 'observaciones' && !row && f.key === 'estado')
    && !(resource === 'convocatorias' && !row && (f.key === 'estado' || f.key === 'fecha_cierre')),
  )
  const ownLegajos = choices.legajos ?? []
  const postLegajo = resource === 'postulaciones'
    ? (row ? (ownLegajos.find(l => Number(l.id) === Number(row.id_legajo)) ?? ownLegajos[0]) : ownLegajos[0])
    : undefined
  const postDocente = postLegajo
    ? choices.docentes?.find(d => Number(d.id) === Number(postLegajo.id_docente))
    : undefined
  const allowedCategories = resource === 'postulaciones'
    ? allowedPromotionCategories(postDocente?.categoria)
    : []
  const [draft, setDraft] = useState(() => {
    const base = Object.fromEntries(fields.map(f => [f.key, initialValue(f, row)]))
    if (!row && presetValues) Object.assign(base, presetValues)
    if (resource === 'postulaciones' && postLegajo) base.id_legajo = String(postLegajo.id)
    return base
  })
  const [facultyId, setFacultyId] = useState(() => {
    if (resource === 'comisiones' && row) {
      const conv = choices.convocatorias?.find(c => c.id === row.id_convocatoria)
      return conv?.id_facultad != null ? String(conv.id_facultad) : ''
    }
    if (resource === 'miembros-comision' && row) {
      const com = choices.comisiones?.find(c => c.id === row.id_comision)
      const dept = choices.departamentos?.find(d => d.id === com?.id_departamento)
      return dept?.id_facultad != null ? String(dept.id_facultad) : ''
    }
    return ''
  })
  const [departmentId, setDepartmentId] = useState(() => {
    if (resource !== 'miembros-comision' || !row) return ''
    const com = choices.comisiones?.find(c => c.id === row.id_comision)
    return com?.id_departamento != null ? String(com.id_departamento) : ''
  })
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
          if (!row) body.estado = '0'
          if (body.estado === '0' && body.fecha_cierre) throw new Error('Una convocatoria abierta debe tener la fecha de cierre vacía.')
          if (body.estado === '1' && !body.fecha_cierre) throw new Error('Una convocatoria cerrada requiere indicar la fecha de cierre.')
          if (body.fecha_cierre && body.fecha_apertura && String(body.fecha_cierre) <= String(body.fecha_apertura)) {
            throw new Error('La fecha de cierre debe ser posterior a la fecha de apertura.')
          }
        }
        if (resource === 'miembros-comision' && body.fecha_termino && body.fecha_incorporacion && String(body.fecha_termino) <= String(body.fecha_incorporacion)) {
          throw new Error('La fecha de término debe ser posterior a la fecha de incorporación.')
        }
        if (resource === 'postulaciones') {
          if (!postLegajo) throw new Error('Debes tener un legajo aperturado antes de presentar una postulación.')
          body.id_legajo = Number(postLegajo.id)
          const selectedConv = choices.convocatorias?.find(c => Number(c.id) === Number(body.id_convocatoria))
          const postDept = postDocente ? choices.departamentos?.find(d => Number(d.id) === Number(postDocente.id_departamento)) : undefined
          if (selectedConv && postDept && Number(selectedConv.id_facultad) !== Number(postDept.id_facultad)) {
            throw new Error('Solo puedes postular a convocatorias de tu facultad.')
          }
          if (selectedConv && !selectedConv.tipo_proceso) body.categoria_solicitada = null
        }
        if (resource === 'presentaciones' && (!!body.id_item === !!body.id_sub_rubro)) throw new Error('Selecciona un ítem o un subrubro, exclusivamente.')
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
        {resource === 'miembros-comision' && (
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Select
              label="Facultad"
              required={!row}
              disabled={!!row}
              value={facultyId}
              onChange={e => {
                setFacultyId(e.target.value)
                setDepartmentId('')
                setDraft({ ...draft, id_comision: '' })
              }}
            >
              <option value="">Selecciona una facultad</option>
              {(choices.facultades ?? []).map(f => (
                <option key={f.id} value={String(f.id)}>{relationLabel('facultades', f, choices)}</option>
              ))}
            </Select>
            <Select
              label="Departamento"
              required={!row}
              disabled={!!row || !facultyId}
              value={departmentId}
              onChange={e => {
                setDepartmentId(e.target.value)
                setDraft({ ...draft, id_comision: '' })
              }}
            >
              <option value="">{facultyId ? 'Selecciona un departamento' : 'Elige primero una facultad'}</option>
              {(choices.departamentos ?? [])
                .filter(d => Number(d.id_facultad) === Number(facultyId))
                .map(d => (
                  <option key={d.id} value={String(d.id)}>{relationLabel('departamentos', d, choices)}</option>
                ))}
            </Select>
            <Select
              label="Comisión"
              required
              disabled={!!row || !departmentId}
              value={draft.id_comision ?? ''}
              onChange={e => setDraft({ ...draft, id_comision: e.target.value })}
            >
              <option value="">{departmentId ? 'Selecciona una comisión' : 'Elige primero un departamento'}</option>
              {sortComisionesDesc(
                (choices.comisiones ?? []).filter(c => row ? c.id === row.id_comision : Number(c.id_departamento) === Number(departmentId)),
                choices.convocatorias,
              ).map(c => (
                <option key={c.id} value={String(c.id)}>{relationLabel('comisiones', c, choices)}</option>
              ))}
            </Select>
          </div>
        )}
        {resource === 'asignaciones-comision' && (
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Select
              label="Facultad"
              value={facultyId}
              onChange={e => {
                setFacultyId(e.target.value)
                setDepartmentId('')
                setDraft({ ...draft, id_postulacion: '', id_comision: '' })
              }}
            >
              <option value="">Todas las facultades</option>
              {(choices.facultades ?? []).map(f => (
                <option key={f.id} value={String(f.id)}>{relationLabel('facultades', f, choices)}</option>
              ))}
            </Select>
            <Select
              label="Departamento"
              value={departmentId}
              onChange={e => {
                setDepartmentId(e.target.value)
                setDraft({ ...draft, id_postulacion: '', id_comision: '' })
              }}
            >
              <option value="">Todos los departamentos</option>
              {(choices.departamentos ?? [])
                .filter(d => !facultyId || Number(d.id_facultad) === Number(facultyId))
                .map(d => (
                  <option key={d.id} value={String(d.id)}>{relationLabel('departamentos', d, choices)}</option>
                ))}
            </Select>
          </div>
        )}
        {resource === 'postulaciones' && (
          postLegajo
            ? <Input label="Legajo" value={formatLegajoLabel(postLegajo)} readOnly disabled />
            : <Notice tone="warning">No tienes un legajo registrado. Debes aperturar tu legajo antes de presentar una postulación.</Notice>
        )}
        <Fields
          fields={
            (resource === 'comisiones'
              ? fields.filter(f => f.key !== 'id_convocatoria')
              : resource === 'miembros-comision'
                ? fields.filter(f => f.key !== 'id_comision')
                : resource === 'postulaciones'
                  ? fields
                      .filter(f => f.key !== 'id_legajo')
                      .map(f => (f.key === 'categoria_solicitada'
                        ? {
                            ...f,
                            options: allowedCategories,
                            hint: postDocente?.categoria
                              ? `Categoría actual: ${String(postDocente.categoria)}.${allowedCategories.length === 0 ? ' Ya cuentas con la categoría máxima (solo aplica ratificación).' : ''}`
                              : undefined,
                          }
                        : f))
                  : fields)
          }
          draft={draft}
          setDraft={setDraft}
          choices={choices}
          editing={!!row}
          orgFilter={resource === 'asignaciones-comision' ? { facultad: facultyId, departamento: departmentId } : undefined}
          presetValues={presetValues}
        />
        {conflictError && <Notice tone="danger">{conflictError}</Notice>}
        <FormFeedback error={error} />
        <div className="panel-header-row">
          <div className="ui-inline">
            <Button type="submit" disabled={!!conflictError || (resource === 'postulaciones' && !postLegajo)}>{busy ? 'Guardando…' : 'Guardar'}</Button>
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

/** Catálogo (rubros, subrubros e ítems) de la tabla de calificaciones vigente. */
async function loadActiveCatalog(api: Api): Promise<Catalogo> {
  const table = pickActiveTable(await api.all('tablas'))
  if (!table) throw new Error('No hay una tabla de calificaciones registrada.')
  return api.catalogo(table.id)
}

/** Alta/edición de mérito guiada: rubro → subrubro → ítem → datos que corresponden al concepto. */
function MeritEditor({ api, row, choices, close, saved }: { api: Api; row?: Row; choices: Choices; close: () => void; saved: () => void }) {
  const definition = definitions.meritos
  const load = useCallback(() => loadActiveCatalog(api), [api])
  const catalog = useApiRemote(api, load)
  const ownLegajos = choices.legajos ?? []
  const currentLegajo = row
    ? (ownLegajos.find(l => Number(l.id) === Number(row.id_legajo)) ?? ownLegajos[0])
    : ownLegajos[0]
  const legajoText = formatLegajoLabel(currentLegajo)
  const [draft, setDraft] = useState<Record<string, string>>(() => {
    const base = Object.fromEntries(definition.fields.map(f => [f.key, initialValue(f, row)]))
    if (currentLegajo) base.id_legajo = String(currentLegajo.id)
    return base
  })
  const [extra, setExtra] = useState(() => extraFromData(row?.datos_especificos))
  const [touched, setTouched] = useState<Picked | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)

  const tree = catalog.data
  const picked = touched ?? (tree && row ? resolveInitial(tree, row.datos_especificos) : emptyPick)
  const rubros = (tree?.rubros ?? []).filter(r => r.numero !== COMMISSION_RUBRO)
  const rubro = rubros.find(r => String(r.id) === picked.rubro)
  const sub = rubro?.subrubros.find(s => String(s.id) === picked.sub)
  const item = sub?.items.find(i => String(i.id) === picked.item)
  const isClassified = Boolean(tree && rubro && sub && (sub.items.length === 0 || item))
  const autoTitle = isClassified ? (item ? item.descripcion : sub!.descripcion) : ''
  const specificFields = rubro && sub ? meritFieldsFor(rubro.numero, Number(sub.orden), extra) : []
  const instructions = [
    ...extractInstructions(rubro?.instrucciones).map(([label, text]) => ['Rubro', label, text] as const),
    ...extractInstructions(sub?.instrucciones).map(([label, text]) => ['Subrubro', label, text] as const),
  ]
  const remainingFields = definition.fields
    .filter(f => f.key !== 'id_legajo' && !(f.key === 'descripcion' && isClassified))

  return <Modal title={`${row ? 'Editar' : 'Registrar'} ${definition.singular}`} busy={busy} close={close}>
    <form className="ui-stack" onSubmit={async e => {
      e.preventDefault(); if (lock.current) return
      lock.current = true; setBusy(true); setError('')
      try {
        if (!currentLegajo) throw new Error('Debes tener un legajo aperturado antes de registrar méritos.')
        const nextDraft = isClassified ? { ...draft, descripcion: autoTitle, id_legajo: String(currentLegajo.id) } : { ...draft, id_legajo: String(currentLegajo.id) }
        const body = serialize(definition.fields, nextDraft, !!row)
        body.id_legajo = Number(currentLegajo.id)
        if (isClassified) {
          const crossError = meritSpecificError(extra)
          if (crossError) throw new Error(crossError)
          body.descripcion = autoTitle
          body.datos_especificos = buildSpecificData(specificFields, extra, row?.datos_especificos, {
            id_tabla_calificacion: Number(tree!.tabla.id), rubro_numero: rubro!.numero, id_sub_rubro: sub!.id, id_item: item?.id ?? null,
          })
        } else {
          if (!String(body.descripcion ?? '').trim()) throw new Error('Ingresa un título descriptivo del mérito.')
          body.datos_especificos = null
        }
        if (row) await api.update('meritos', row.id, body); else await api.create('meritos', body)
        saved()
      } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar.') }
      finally { lock.current = false; setBusy(false) }
    }}>
      <fieldset disabled={busy} className="user-form-fields ui-stack">
        <RemoteStatus {...catalog} />
        {currentLegajo
          ? <Input label="Legajo" value={legajoText} readOnly disabled />
          : <Notice tone="warning">No tienes un legajo registrado. Solicita o apertura tu legajo antes de registrar méritos.</Notice>}
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Select label="Rubro (opcional)" disabled={!tree} value={picked.rubro} onChange={e => setTouched({ rubro: e.target.value, sub: '', item: '' })}>
            <option value="">{tree ? 'Sin rubro (opcional)' : 'Cargando rubros…'}</option>
            {rubros.map(r => <option key={r.id} value={String(r.id)}>{r.numero}. {r.denominacion}</option>)}
          </Select>
          <Select label="Subrubro (opcional)" disabled={!rubro} value={picked.sub} onChange={e => setTouched({ ...picked, sub: e.target.value, item: '' })}>
            <option value="">{rubro ? 'Sin subrubro (opcional)' : 'Elige primero un rubro'}</option>
            {(rubro?.subrubros ?? []).map(s => <option key={s.id} value={String(s.id)}>{rubro!.numero}.{String(s.orden)} {s.descripcion}</option>)}
          </Select>
          {sub && sub.items.length > 0 && (
            <Select label="Ítem (opcional)" value={picked.item} onChange={e => setTouched({ ...picked, item: e.target.value })}>
              <option value="">Sin ítem (opcional)</option>
              {sub.items.map(i => <option key={i.id} value={String(i.id)}>{i.descripcion} · {String(i.puntaje_por_unidad)} pts</option>)}
            </Select>
          )}
        </div>

        {sub && sub.items.length === 0 && <p className="ui-muted">Este subrubro se califica directamente: no requiere seleccionar un ítem.</p>}
        {instructions.length > 0 && <Notice>
          <strong>Indicaciones del reglamento</strong>
          <ul className="ui-stack">{instructions.map(([scope, label, text]) => <li key={`${scope}-${label}`}><strong>{scope} · {label}:</strong> {text}</li>)}</ul>
        </Notice>}
        <Fields
          fields={remainingFields}
          draft={isClassified ? { ...draft, descripcion: autoTitle } : draft}
          setDraft={setDraft}
          choices={choices}
          editing={!!row}
        />
        {specificFields.length > 0 && <div className="ui-stack">
          <h3>Datos para la calificación</h3>
          <p className="ui-muted">Completa lo que corresponde a este concepto; la comisión lo usará para calcular el puntaje.</p>
          <Fields fields={specificFields} draft={extra} setDraft={setExtra} choices={{}} />
        </div>}
        <FormFeedback error={error} />
        <div className="ui-inline">
          <Button type="submit" disabled={!tree || !currentLegajo}>{busy ? 'Guardando…' : 'Guardar'}</Button>
          <Button variant="secondary" onClick={close}>Cancelar</Button>
        </div>
      </fieldset>
    </form>
  </Modal>
}

/** Alta de versión documental en modo demostración: mérito + selector PDF sin ruta ni versión manual. */
function DocumentEditor({ api, choices, existingRows, close, saved }: { api: Api; choices: Choices; existingRows: Row[]; close: () => void; saved: () => void }) {
  const [rubroId, setRubroId] = useState('')
  const [subrubroId, setSubrubroId] = useState('')
  const [itemId, setItemId] = useState('')
  const [meritId, setMeritId] = useState('')
  const [fileName, setFileName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const rubros = (choices.rubros ?? []).filter(r => Number(r.numero) !== COMMISSION_RUBRO)
  const selectedRubro = rubros.find(r => String(r.id) === rubroId)
  const subrubros = rubroId ? (choices.subrubros ?? []).filter(s => String(s.id_rubro) === rubroId) : []
  const subItems = subrubroId ? (choices.items ?? []).filter(i => String(i.id_sub_rubro) === subrubroId) : []
  const meritos = (choices.meritos ?? []).filter(m => {
    if (!rubroId && !subrubroId && !itemId) return true
    const clasif = readClasificacion(m.datos_especificos as Json | undefined)
    if (!clasif) return false
    if (selectedRubro && clasif.rubro_numero !== Number(selectedRubro.numero)) return false
    if (subrubroId && clasif.id_sub_rubro !== Number(subrubroId)) return false
    if (itemId && clasif.id_item !== Number(itemId)) return false
    return true
  })

  return <Modal title="Registrar versión de documento" busy={busy} close={close}>
    <form className="ui-stack" onSubmit={async e => {
      e.preventDefault(); if (lock.current) return
      lock.current = true; setBusy(true); setError('')
      try {
        if (!meritId) throw new Error('Selecciona el mérito al que pertenece el archivo.')
        const meritNum = Number(meritId)
        const nextVersion = existingRows
          .filter(d => Number(d.id_registro_merito) === meritNum)
          .reduce((max, d) => Math.max(max, Number(d.numero_version ?? 0)), 0) + 1
        const effectiveName = fileName || `archivo_merito_${meritNum}_v${nextVersion}.pdf`
        await api.create('documentos', {
          id_registro_merito: meritNum,
          numero_version: nextVersion,
          nombre_archivo: effectiveName,
          ruta_archivo: `archivo_merito_${meritNum}_v${nextVersion}.pdf`,
        })
        saved()
      } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar.') }
      finally { lock.current = false; setBusy(false) }
    }}>
      <fieldset disabled={busy} className="user-form-fields ui-stack">
        {rubros.length > 0 && (
          <div className="grid items-start gap-4 md:grid-cols-3">
            <Select
              label="Rubro (opcional)"
              value={rubroId}
              onChange={e => {
                setRubroId(e.target.value)
                setSubrubroId('')
                setItemId('')
                setMeritId('')
              }}
            >
              <option value="">Todos los rubros</option>
              {rubros.map(r => (
                <option key={r.id} value={String(r.id)}>{relationLabel('rubros', r, choices)}</option>
              ))}
            </Select>
            <Select
              label="Subrubro (opcional)"
              disabled={!rubroId}
              value={subrubroId}
              onChange={e => {
                setSubrubroId(e.target.value)
                setItemId('')
                setMeritId('')
              }}
            >
              <option value="">{rubroId ? 'Todos los subrubros' : 'Elige primero un rubro'}</option>
              {subrubros.map(s => (
                <option key={s.id} value={String(s.id)}>{relationLabel('subrubros', s, choices)}</option>
              ))}
            </Select>
            {subItems.length > 0 && (
              <Select
                label="Ítem (opcional)"
                value={itemId}
                onChange={e => {
                  setItemId(e.target.value)
                  setMeritId('')
                }}
              >
                <option value="">Todos los ítems</option>
                {subItems.map(i => (
                  <option key={i.id} value={String(i.id)}>{relationLabel('items', i, choices)}</option>
                ))}
              </Select>
            )}
          </div>
        )}
        <Select label="Mérito" required value={meritId} onChange={e => setMeritId(e.target.value)}>
          <option value="">Selecciona un mérito</option>
          {meritos.map(m => (
            <option key={m.id} value={String(m.id)}>{relationLabel('meritos', m, choices)}</option>
          ))}
        </Select>
        <div className="ui-field">
          <span className="ui-field__label">Archivo PDF</span>
          <div className="ui-inline">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,application/pdf"
              className="sr-only"
              aria-label="Seleccionar archivo PDF"
              onChange={e => setFileName(e.target.files?.[0]?.name ?? '')}
            />
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              Seleccionar archivo PDF
            </Button>
            {fileName ? <span>{fileName}</span> : <span className="ui-muted">Ningún archivo seleccionado</span>}
          </div>
          <span className="ui-field__hint">La versión se asigna automáticamente según los archivos del mérito.</span>
        </div>
        {!fileName && (
          <Notice tone="warning">
            No se ha adjuntado ningún archivo PDF. Al guardar en modo demostración se registrará una referencia de ejemplo.
          </Notice>
        )}
        <FormFeedback error={error} />
        <div className="ui-inline">
          <Button type="submit">{busy ? 'Guardando…' : 'Guardar'}</Button>
          <Button variant="secondary" onClick={close}>Cancelar</Button>
        </div>
      </fieldset>
    </form>
  </Modal>
}

/** Alta de presentación de mérito con filtros en cascada (Rubro -> Subrubro -> Ítem opcional -> Mérito) y autocarga desde clasificación del mérito. */
export function PresentationEditor({
  api,
  choices,
  existingRows,
  presetValues,
  close,
  saved,
}: {
  api: Api
  choices: Choices
  existingRows: Row[]
  presetValues?: Record<string, string>
  close: () => void
  saved: () => void
}) {
  const [postulacionId, setPostulacionId] = useState(() => presetValues?.id_postulacion ?? '')
  const [rubroId, setRubroId] = useState('')
  const [subrubroId, setSubrubroId] = useState('')
  const [itemId, setItemId] = useState('')
  const [meritId, setMeritId] = useState('')
  const [versionDocId, setVersionDocId] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)

  const selectedPost = (choices.postulaciones ?? []).find(p => String(p.id) === postulacionId)
  const selectedConv = selectedPost
    ? (choices.convocatorias ?? []).find(c => Number(c.id) === Number(selectedPost.id_convocatoria))
    : undefined

  const rubros = (choices.rubros ?? []).filter(r =>
    (!selectedConv || Number(r.id_tabla_calificacion) === Number(selectedConv.id_tabla_calificacion)) &&
    Number(r.numero) !== COMMISSION_RUBRO,
  )
  const selectedRubro = rubros.find(r => String(r.id) === rubroId)

  const subrubros = rubroId
    ? (choices.subrubros ?? []).filter(s => String(s.id_rubro) === rubroId)
    : []

  const subItems = subrubroId
    ? (choices.items ?? []).filter(i => String(i.id_sub_rubro) === subrubroId)
    : []
  const hasItems = subItems.length > 0

  const alreadyPresented = new Set(
    (existingRows.length ? existingRows : (choices.presentaciones ?? []))
      .filter(p => !postulacionId || String(p.id_postulacion) === postulacionId)
      .map(p => Number(p.id_registro_merito)),
  )

  const meritos = (choices.meritos ?? []).filter(m => {
    if (selectedPost && Number(m.id_legajo) !== Number(selectedPost.id_legajo)) return false
    if (postulacionId && alreadyPresented.has(Number(m.id))) return false
    const clasif = readClasificacion(m.datos_especificos as Json | undefined)
    if (!clasif) return true
    if (selectedRubro && clasif.rubro_numero !== Number(selectedRubro.numero)) return false
    if (subrubroId && clasif.id_sub_rubro !== Number(subrubroId)) return false
    if (itemId && clasif.id_item != null && clasif.id_item !== Number(itemId)) return false
    return true
  })

  const versiones = meritId
    ? (choices.documentos ?? []).filter(d => String(d.id_registro_merito) === meritId)
    : []

  function handleMeritChange(nextMeritId: string) {
    setMeritId(nextMeritId)
    setVersionDocId('')
    if (!nextMeritId) return
    const merit = (choices.meritos ?? []).find(m => String(m.id) === nextMeritId)
    const clasif = merit ? readClasificacion(merit.datos_especificos as Json | undefined) : null
    if (!clasif) return
    const targetRubro = rubros.find(r => Number(r.numero) === clasif.rubro_numero)
    if (!targetRubro) return
    setRubroId(String(targetRubro.id))
    const targetSub = (choices.subrubros ?? []).find(
      s => Number(s.id_rubro) === Number(targetRubro.id) && Number(s.id) === clasif.id_sub_rubro,
    )
    if (!targetSub) {
      setSubrubroId('')
      setItemId('')
      return
    }
    setSubrubroId(String(targetSub.id))
    const targetItems = (choices.items ?? []).filter(i => Number(i.id_sub_rubro) === Number(targetSub.id))
    if (clasif.id_item != null && targetItems.some(i => Number(i.id) === clasif.id_item)) {
      setItemId(String(clasif.id_item))
    } else {
      setItemId('')
    }
  }

  return (
    <Modal title="Registrar presentación de mérito" busy={busy} close={close}>
      <form
        className="ui-stack"
        onSubmit={async e => {
          e.preventDefault()
          if (lock.current) return
          lock.current = true
          setBusy(true)
          setError('')
          try {
            if (!postulacionId) throw new Error('Selecciona una postulación.')
            if (!rubroId || !subrubroId) throw new Error('Selecciona el rubro y el subrubro.')
            if (hasItems && !itemId) throw new Error('Selecciona el ítem correspondiente al subrubro.')
            if (!meritId) throw new Error('Selecciona el mérito que deseas presentar.')
            if (!versionDocId) throw new Error('Selecciona la versión del documento que respalda el mérito.')
            const qty = Number(cantidad)
            if (!Number.isInteger(qty) || qty < 1) throw new Error('La cantidad declarada debe ser un entero mayor o igual a 1.')
            await api.create('presentaciones', {
              id_postulacion: Number(postulacionId),
              id_registro_merito: Number(meritId),
              id_version_doc: Number(versionDocId),
              id_sub_rubro: hasItems ? null : Number(subrubroId),
              id_item: hasItems ? Number(itemId) : null,
              cantidad_declarada: qty,
            })
            saved()
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'No se pudo guardar.')
          } finally {
            lock.current = false
            setBusy(false)
          }
        }}
      >
        <fieldset disabled={busy} className="user-form-fields ui-stack">
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Select
              label="Postulación"
              required
              disabled={Boolean(presetValues?.id_postulacion)}
              value={postulacionId}
              onChange={e => {
                setPostulacionId(e.target.value)
                setRubroId('')
                setSubrubroId('')
                setItemId('')
                setMeritId('')
                setVersionDocId('')
              }}
            >
              <option value="">Selecciona una postulación</option>
              {(choices.postulaciones ?? []).map(p => (
                <option key={p.id} value={String(p.id)}>{relationLabel('postulaciones', p, choices)}</option>
              ))}
            </Select>
            <Select
              label="Rubro"
              required
              value={rubroId}
              onChange={e => {
                setRubroId(e.target.value)
                setSubrubroId('')
                setItemId('')
                setMeritId('')
                setVersionDocId('')
              }}
            >
              <option value="">Selecciona un rubro</option>
              {rubros.map(r => (
                <option key={r.id} value={String(r.id)}>{relationLabel('rubros', r, choices)}</option>
              ))}
            </Select>
            <Select
              label="Subrubro"
              required
              disabled={!rubroId}
              value={subrubroId}
              onChange={e => {
                setSubrubroId(e.target.value)
                setItemId('')
                setMeritId('')
                setVersionDocId('')
              }}
            >
              <option value="">{rubroId ? 'Selecciona un subrubro' : 'Elige primero un rubro'}</option>
              {subrubros.map(s => (
                <option key={s.id} value={String(s.id)}>{relationLabel('subrubros', s, choices)}</option>
              ))}
            </Select>
            {hasItems && (
              <Select
                label="Ítem"
                required
                value={itemId}
                onChange={e => {
                  setItemId(e.target.value)
                  setMeritId('')
                  setVersionDocId('')
                }}
              >
                <option value="">Selecciona un ítem</option>
                {subItems.map(i => (
                  <option key={i.id} value={String(i.id)}>{relationLabel('items', i, choices)}</option>
                ))}
              </Select>
            )}
            <Select
              label="Mérito"
              required
              value={meritId}
              onChange={e => handleMeritChange(e.target.value)}
            >
              <option value="">Selecciona un mérito</option>
              {meritos.map(m => (
                <option key={m.id} value={String(m.id)}>{relationLabel('meritos', m, choices)}</option>
              ))}
            </Select>
            <Select
              label="Versión del documento"
              required
              disabled={!meritId}
              value={versionDocId}
              onChange={e => setVersionDocId(e.target.value)}
            >
              <option value="">{meritId ? 'Selecciona una versión' : 'Elige primero un mérito'}</option>
              {versiones.map(v => (
                <option key={v.id} value={String(v.id)}>{relationLabel('documentos', v, choices)}</option>
              ))}
            </Select>
            <Input
              label="Cantidad declarada"
              type="number"
              min={1}
              step="1"
              required
              value={cantidad}
              onChange={e => setCantidad(e.target.value)}
            />
          </div>
          <FormFeedback error={error} />
          <div className="ui-inline">
            <Button type="submit">{busy ? 'Guardando…' : 'Guardar'}</Button>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}

export function ResourcePanel({
  api,
  resource,
  writable = false,
  review = false,
  onChanged,
  filterRows,
  extraActions,
  extraStatus,
  presetValues,
}: {
  api: Api
  resource: Resource
  writable?: boolean
  review?: boolean
  onChanged?: () => void
  filterRows?: (row: Row, choices: Choices) => boolean
  extraActions?: (row: Row, choices: Choices) => ReactNode
  extraStatus?: (row: Row, choices: Choices) => ReactNode
  presetValues?: Record<string, string>
}) {
  const definition = definitions[resource]
  const load = useCallback(async () => {
    const relations = new Set(definition.fields.flatMap(f => f.relation ? [f.relation] : []))
    if (resource === 'presentaciones') for (const r of ['convocatorias','rubros','subrubros','items'] as const) relations.add(r)
    if (resource === 'comisiones') relations.add('facultades')
    if (resource === 'miembros-comision') for (const r of ['departamentos','convocatorias','postulaciones','legajos'] as const) relations.add(r)
    if (resource === 'asignaciones-comision') for (const r of ['departamentos','convocatorias','legajos','docentes','miembros-comision','usuarios','asignaciones-comision'] as const) relations.add(r)
    if (resource === 'postulaciones') relations.add('docentes')
    if (resource === 'docentes') relations.add('facultades')
    if (resource === 'subrubros') relations.add('rubros')
    if (resource === 'items') for (const r of ['rubros','subrubros'] as const) relations.add(r)
    if (resource === 'evaluaciones' || relations.has('evaluaciones')) {
      for (const r of ['asignaciones-comision','postulaciones','convocatorias','legajos','docentes','comisiones','departamentos'] as const) relations.add(r)
    }
    if (resource === 'evaluaciones-merito' || resource === 'validaciones') relations.add('meritos')
    if (resource === 'observaciones') for (const r of ['presentaciones','meritos'] as const) relations.add(r)
    if (resource === 'subsanaciones') for (const r of ['validaciones','presentaciones','meritos'] as const) relations.add(r)
    const [rows, choices, catalogo] = await Promise.all([
      api.all(resource),
      Promise.all([...relations].map(async r => [r, r === 'usuarios' ? (await api.usuarios().catch(() => [])).map(u => ({ ...u } as Row)) : await api.all(r).catch(() => [])] as const)),
      (resource === 'meritos' || resource === 'documentos') ? loadActiveCatalog(api).catch(() => undefined) : Promise.resolve(undefined),
    ])
    const choicesObj = Object.fromEntries(choices) as Choices
    if ((resource === 'meritos' || resource === 'documentos') && catalogo) {
      choicesObj.rubros = catalogo.rubros.map(r => ({ id: r.id, numero: r.numero, denominacion: r.denominacion }))
      choicesObj.subrubros = catalogo.rubros.flatMap(r => r.subrubros.map(s => ({ id: s.id, id_rubro: r.id, orden: s.orden, descripcion: s.descripcion })))
      choicesObj.items = catalogo.rubros.flatMap(r => r.subrubros.flatMap(s => s.items.map(i => ({ id: i.id, id_sub_rubro: s.id, descripcion: i.descripcion }))))
    }
    return { rows, choices: choicesObj, catalogo }
  }, [api, resource, definition])
  const remote = useApiRemote(api, load)
  const [editor, setEditor] = useState<Row | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [previewing, setPreviewing] = useState<Row | null>(null)
  const [query, setQuery] = useState('')
  const [org, setOrg] = useState<OrgSelection>(emptyOrgSelection)
  const [rubric, setRubric] = useState<RubricSelection>(emptyRubricSelection)
  const [message, setMessage] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const orgFiltered = resource === 'docentes' || resource === 'departamentos' || resource === 'comisiones'
  const rubricFiltered = resource === 'subrubros' || resource === 'items' || resource === 'meritos' || resource === 'documentos'
  useEffect(() => { if (message && remote.data) heading.current?.focus() }, [message, remote.data])
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 4000)
    return () => window.clearTimeout(timer)
  }, [message])
  function changed() { setEditor(null); setDeleting(null); setMessage('Cambios guardados.'); api.invalidate(); onChanged?.() }
  const visibleRows = remote.data
    ? (resource === 'convocatorias' ? sortConvocatoriasDesc(remote.data.rows) : remote.data.rows).filter(r => {
        if (filterRows && !filterRows(r, remote.data!.choices)) return false
        if (orgFiltered && !matchesOrg(org, orgScope(resource, r, remote.data!.choices))) return false
        if (rubricFiltered) {
          if (resource === 'meritos' || resource === 'documentos') {
            const targetMerit = resource === 'meritos'
              ? r
              : remote.data!.choices.meritos?.find(m => Number(m.id) === Number(r.id_registro_merito))
            const clasif = targetMerit ? readClasificacion(targetMerit.datos_especificos as Json | undefined) : null
            const rub = clasif ? remote.data!.choices.rubros?.find(rb => Number(rb.numero) === clasif.rubro_numero) : undefined
            const scope: RubricSelection = clasif
              ? {
                  rubro: rub ? String(rub.id) : '',
                  subrubro: String(clasif.id_sub_rubro),
                  item: clasif.id_item != null ? String(clasif.id_item) : '',
                }
              : emptyRubricSelection
            if (!matchesRubric(rubric, scope)) return false
          } else if (!matchesRubric(rubric, rubricScope(resource, r, remote.data!.choices))) {
            return false
          }
        }
        const q = query.trim().toLocaleLowerCase()
        if (!q) return true
        if (resource === 'documentos') {
          const merit = remote.data!.choices.meritos?.find(m => Number(m.id) === Number(r.id_registro_merito))
          return `${String(r.nombre_archivo ?? '')} ${String(merit?.descripcion ?? '')}`.toLocaleLowerCase().includes(q)
        }
        return JSON.stringify(r).toLocaleLowerCase().includes(q)
      })
    : []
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
      {orgFiltered && <OrgFilters
        facultades={remote.data.choices.facultades ?? []}
        departamentos={remote.data.choices.departamentos ?? []}
        value={org}
        onChange={setOrg}
      />}
      {rubricFiltered && <RubricFilters
        rubros={remote.data.choices.rubros ?? []}
        subrubros={remote.data.choices.subrubros ?? []}
        items={remote.data.choices.items ?? []}
        value={rubric}
        onChange={setRubric}
        showItem={resource === 'meritos' || resource === 'documentos'}
      />}
      <Input label={resource === 'documentos' ? 'Buscar por nombre de archivo o mérito' : `Buscar en ${definition.title.toLowerCase()}`} type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {!visibleRows.length && <EmptyState title="No hay registros">Los registros aparecerán aquí cuando se guarden. Ajusta los filtros si hay registros ocultos.</EmptyState>}
      {visibleRows.map(row => {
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
        const specificData = resource === 'meritos' && row.datos_especificos && typeof row.datos_especificos === 'object' && !Array.isArray(row.datos_especificos)
          ? Object.fromEntries(
              Object.entries(row.datos_especificos).filter(
                ([key, val]) => key !== 'clasificacion' && !(key === 'fuente' && String(val ?? '') === 'padron_docentes_unp.md'),
              ),
            ) as { [key: string]: Json }
          : null
        const hasSpecificData = !!specificData && Object.keys(specificData).length > 0
        const savedClasif = resource === 'meritos' ? readClasificacion(row.datos_especificos as Json | undefined) : null
        const meritCatalogRubro = savedClasif && remote.data!.catalogo
          ? remote.data!.catalogo.rubros.find(rb => rb.numero === savedClasif.rubro_numero)
          : undefined
        const meritCatalogSub = savedClasif && meritCatalogRubro
          ? meritCatalogRubro.subrubros.find(s => s.id === savedClasif.id_sub_rubro)
          : undefined
        const meritCatalogItem = savedClasif?.id_item != null && meritCatalogSub
          ? meritCatalogSub.items.find(i => i.id === savedClasif.id_item)
          : undefined
        const cardHeader = <><h3>{recordTitle}</h3><div className="ui-inline">{extraStatus?.(row, choices)}{statusLabel(resource, row) && <Badge tone={row.estado === '2' || row.decision === false ? 'danger' : row.estado === '0' || row.decision === true || row.estado_revision || row.estado_publicacion ? 'success' : 'info'}>{statusLabel(resource, row)}</Badge>}</div></>
        const cardBody = <>
          <dl className={resource === 'presentaciones' ? 'remote-details remote-details--3cols' : 'remote-details'}>
            {resource === 'meritos' && (
              <>
                <div><dt>Rubro</dt><dd>{meritCatalogRubro ? `${meritCatalogRubro.numero}. ${meritCatalogRubro.denominacion}` : 'Sin registrar'}</dd></div>
                <div><dt>Subrubro</dt><dd>{meritCatalogSub ? meritCatalogSub.descripcion : 'Sin registrar'}</dd></div>
                <div><dt>Ítem</dt><dd>{meritCatalogItem ? meritCatalogItem.descripcion : 'Sin registrar'}</dd></div>
              </>
            )}
            {definition.fields
            .filter(f => {
              if (statusLabel(resource, row) && (f.key === 'estado' || f.key === 'decision' || f.key === 'estado_revision' || f.key === 'estado_publicacion')) return false
              if (resource === 'convocatorias' && f.key === 'num_resolucion' && row.num_resolucion) return false
              if (resource === 'meritos' && (f.key === 'descripcion' || f.key === 'id_legajo')) return false
              if (resource === 'documentos' && f.key === 'ruta_archivo') return false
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
          {hasSpecificData && <details><summary>Condiciones acreditadas</summary><DataDetails value={specificData!} /></details>}
          <div className="panel-header-row">
            <div className="ui-inline">
              {resource === 'documentos' && <Button variant="primary" onClick={() => setPreviewing(row)}>Visualizar archivo</Button>}
              {writable && definition.edit && <Button variant="secondary" onClick={() => setEditor(row)}>Editar {definition.singular}</Button>}
              {review && resource === 'subsanaciones' && !row.estado_revision && <Action label="Aprobar subsanación" run={() => api.update(resource, row.id, { estado_revision: true })} done={changed} />}
              {review && resource === 'informes' && !row.estado_publicacion && <Action label="Publicar informe" run={() => api.publicar(row.id)} done={changed} />}
              {extraActions?.(row, choices)}
            </div>
            {writable && definition.remove && (
              <Button
                variant="danger"
                className={resource === 'documentos' ? 'btn-compact' : undefined}
                onClick={() => setDeleting(row)}
              >
                {resource === 'documentos' ? 'Eliminar' : `Eliminar ${definition.singular}`}
              </Button>
            )}
          </div>
        </>
        if (resource === 'meritos' || resource === 'presentaciones') {
          return (
            <details key={row.id} open className="remote-record ui-stack">
              <summary className="panel-header-row">{cardHeader}</summary>
              {cardBody}
            </details>
          )
        }
        return <article key={row.id} className="remote-record ui-stack">
        <div className="panel-header-row">{cardHeader}</div>
        {cardBody}
      </article>
      })}
      {editor && (resource === 'meritos'
        ? <MeritEditor api={api} row={editor === 'new' ? undefined : editor} choices={remote.data.choices} close={() => setEditor(null)} saved={changed} />
        : resource === 'documentos' && editor === 'new'
          ? <DocumentEditor api={api} choices={remote.data.choices} existingRows={remote.data.rows} close={() => setEditor(null)} saved={changed} />
          : resource === 'presentaciones' && editor === 'new'
            ? <PresentationEditor api={api} choices={remote.data.choices} existingRows={remote.data.rows} presetValues={presetValues} close={() => setEditor(null)} saved={changed} />
            : <Editor api={api} resource={resource} row={editor === 'new' ? undefined : editor} choices={remote.data.choices} presetValues={presetValues} close={() => setEditor(null)} saved={changed} />)}
      {previewing && (
        <Modal title={String(previewing.nombre_archivo ?? 'Archivo PDF')} busy={false} close={() => setPreviewing(null)}>
          <div className="ui-stack">
            <Notice tone="warning">
              No es posible visualizar el archivo «{String(previewing.nombre_archivo ?? 'documento.pdf')}» porque no existe un almacenamiento binario conectado en esta demostración.
            </Notice>
            <div className="ui-inline">
              <Button variant="secondary" onClick={() => setPreviewing(null)}>Cerrar</Button>
            </div>
          </div>
        </Modal>
      )}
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
