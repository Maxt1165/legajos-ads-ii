import { useState } from 'react'
import { Badge, Button, EmptyState, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { rubric } from '../evaluation/model'
import type { Teacher } from '../evaluation/model'
import { audit, processIssues, tableIssues } from './model'
import { childItems, getRecordItem, recordItems } from '../records/items'
import { criterionItem } from './relations'
import type { Account, Administration, AdminView, Criterion, Process, Role, TableVersion } from './model'

export type AdminProps = { state: Administration; save: (next: Administration) => void; actor: Account; teachers: Teacher[] }
const roles: Role[] = ['Docente', 'Comisión de Evaluación', 'Administrador']
const blankUser = (): Account => ({ id: crypto.randomUUID(), name: '', email: '', active: true, roles: ['Docente'] })
const blankCriterion = (index: number): Criterion => ({ id: crypto.randomUUID(), rubric: index, name: '', subitem: '', unit: 0, cap: rubric[index][1], group: '', groupCap: rubric[index][1], exclusive: false, bonus: 0, restriction: '' })

function Users({ state, save, actor, teachers }: AdminProps) {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [form, setForm] = useState(blankUser)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const existing = state.users.some(u => u.id === form.id)
  const matches = state.users.filter(u => `${u.name} ${u.email}`.toLowerCase().includes(query.trim().toLowerCase()) && (!role || u.roles.includes(role as Role)))
  return <div className="ui-stack"><Panel className="ui-stack"><h2>Buscar usuarios y roles</h2><div className="grid gap-4 md:grid-cols-2"><Input label="Nombre o correo institucional" type="search" value={query} onChange={e => setQuery(e.target.value)} /><Select label="Rol" value={role} onChange={e => setRole(e.target.value)}><option value="">Todos los roles</option>{roles.map(r => <option key={r}>{r}</option>)}</Select></div>
    {matches.map(u => <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] py-3" key={u.id}><div><strong>{u.name}</strong><p className="ui-muted">{u.email} · {u.roles.join(', ')}</p><Badge tone={u.active ? 'success' : 'neutral'}>{u.active ? 'Activo' : 'Inactivo'}</Badge></div><Button variant="secondary" onClick={() => { setForm({ ...u, roles: [...u.roles] }); setError(''); setMessage('') }}>Editar usuario</Button></div>)}
    {!matches.length && <EmptyState title="No se encontraron usuarios">Cambia el nombre o el filtro de rol.</EmptyState>}
    <Button variant="secondary" onClick={() => { setForm(blankUser()); setError(''); setMessage('') }}>Nuevo usuario</Button>
  </Panel><Panel className="ui-stack"><h2>{existing ? 'Modificar usuario' : 'Registrar usuario'}</h2><form className="ui-stack" onSubmit={e => {
    e.preventDefault(); setError(''); setMessage('')
    const email = form.email.trim().toLowerCase()
    if (!form.name.trim() || !/^[^\s@]+@unp\.edu\.pe$/.test(email)) { setError('Ingresa el nombre y un correo institucional @unp.edu.pe.'); return }
    if (!form.roles.length) { setError('Asigna al menos un rol.'); return }
    if (form.roles.includes('Docente') && !teachers.some(t => t.id === form.teacherId)) { setError('Vincula la cuenta a un docente para habilitar su portal personal.'); return }
    if (state.users.some(u => u.id !== form.id && u.email.toLowerCase() === email)) { setError('El correo ya pertenece a otro usuario.'); return }
    if (form.id === actor.id && (!form.active || !form.roles.includes('Administrador'))) { setError('No puedes desactivar tu propia cuenta ni retirar tu rol administrador.'); return }
    if (form.teacherId && state.users.some(u => u.id !== form.id && u.teacherId === form.teacherId)) { setError('Ese docente ya tiene una cuenta vinculada.'); return }
    if (form.roles.includes('Comisión de Evaluación') && !form.department) { setError('Selecciona el departamento de la comisión.'); return }
    const user = { ...form, name: form.name.trim(), email, teacherId: form.roles.includes('Docente') ? form.teacherId : undefined, department: form.roles.includes('Comisión de Evaluación') ? form.department : undefined }
    try { save(audit({ ...state, users: [...state.users.filter(u => u.id !== form.id), user] }, actor.name, existing ? 'Modificar usuario y roles' : 'Registrar usuario', user.email)) }
    catch (cause) { setError((cause as Error).message); return }
    setForm(user); setMessage(existing ? 'Usuario actualizado.' : 'Usuario registrado.')
  }}><Input label="Nombre" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /><Input label="Correo institucional" required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
    <fieldset className="rounded-md border border-[var(--color-border)] p-4"><legend>Roles asignados (al menos uno)</legend><div className="flex flex-wrap gap-4">{roles.map(r => <label className="flex items-center gap-2" key={r}><input type="checkbox" checked={form.roles.includes(r)} onChange={e => setForm({ ...form, roles: e.target.checked ? [...form.roles, r] : form.roles.filter(v => v !== r) })} />{r}</label>)}</div></fieldset>
    <Select label="Estado de cuenta" value={String(form.active)} onChange={e => setForm({ ...form, active: e.target.value === 'true' })}><option value="true">Activo</option><option value="false">Inactivo</option></Select>
    {form.roles.includes('Docente') && <Select label="Docente vinculado" required value={form.teacherId ?? ''} onChange={e => setForm({ ...form, teacherId: e.target.value || undefined })}><option value="">Seleccionar docente</option>{teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>}
    {form.roles.includes('Comisión de Evaluación') && <Select label="Departamento asignado" required value={form.department ?? ''} onChange={e => setForm({ ...form, department: e.target.value })}><option value="">Seleccionar departamento</option>{[...new Set(teachers.map(t => t.department))].map(department => <option key={department}>{department}</option>)}</Select>}
    <div className="ui-inline"><Button type="submit">{existing ? 'Guardar cambios' : 'Registrar usuario'}</Button><Button variant="secondary" onClick={() => { setForm(blankUser()); setError(''); setMessage('Formulario limpiado.') }}>Cancelar</Button></div></form>{error && <Notice tone="danger">{error}</Notice>}{message && <Notice tone="success">{message}</Notice>}</Panel></div>
}

function Tables({ state, save, actor }: AdminProps) {
  const [tableId, setTableId] = useState(state.tables[0].id)
  const table = state.tables.find(t => t.id === tableId) ?? state.tables[0]
  const [index, setIndex] = useState(0)
  const [form, setForm] = useState(() => blankCriterion(0))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const locked = table.status === 'Vigente' || state.processes.some(p => p.tableId === table.id)
  const [max, setMax] = useState('')
  function update(next: TableVersion, operation: string) {
    try { save(audit({ ...state, tables: state.tables.map(t => t.id === next.id ? next : t) }, actor.name, operation, next.name)); return true }
    catch (cause) { setError((cause as Error).message); return false }
  }
  return <div className="ui-stack"><Panel className="ui-stack"><h2>Versión y vigencia</h2><Select label="Tabla de Calificaciones" value={table.id} onChange={e => { setTableId(e.target.value); setIndex(0); setForm(blankCriterion(0)); setMessage(''); setError('') }}>{state.tables.map(t => <option key={t.id} value={t.id}>{t.name} · {t.status}</option>)}</Select><p>{table.from} a {table.to} · Mínimo {table.minimum} · <Badge>{table.status}</Badge></p>
    {locked && <Notice>Esta versión está vigente o vinculada a una convocatoria. Crea una nueva versión para conservar el historial de evaluaciones.</Notice>}
    <Button variant="secondary" onClick={() => {
      const next: TableVersion = { ...table, id: crypto.randomUUID(), name: `${table.name} · revisión ${state.tables.length}`, status: 'Borrador', criteria: table.criteria.map(c => ({ ...c })) }
      try { save(audit({ ...state, tables: [...state.tables, next] }, actor.name, 'Crear versión de tabla', next.name)) }
      catch (cause) { setError((cause as Error).message); return }
      setTableId(next.id); setMessage('Nueva versión en borrador.'); setError('')
    }}>Crear nueva versión</Button>
    {!locked && <form key={table.id} className="ui-stack" onSubmit={e => {
      e.preventDefault()
      const data = new FormData(e.currentTarget)
      const publish = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'publish'
      const next: TableVersion = { ...table, name: String(data.get('name')).trim(), from: String(data.get('from')), to: String(data.get('to')), status: publish ? 'Vigente' : 'Borrador' }
      const issues = tableIssues(next)
      if (issues.length) { setError(issues.join(' ')); return }
      if (!update(next, publish ? 'Publicar versión de tabla' : 'Guardar datos de tabla')) return
      setError(''); setMessage(publish ? 'Tabla publicada para nuevas convocatorias.' : 'Datos de tabla guardados.')
    }}>
      <Input label="Nombre de versión" name="name" required defaultValue={table.name} />
      <div className="grid gap-4 md:grid-cols-2"><Input label="Vigencia desde" name="from" required type="date" defaultValue={table.from} /><Input label="Vigencia hasta" name="to" required type="date" defaultValue={table.to} /></div>
      <div className="flex flex-wrap gap-3"><Button type="submit" variant="secondary" value="draft">Guardar datos de tabla</Button><Button type="submit" value="publish">Publicar versión</Button></div>
    </form>}
  </Panel><Panel className="ui-stack"><h2>Rubros y subítems</h2><Select label="Buscar rubro" value={index} onChange={e => { const i = Number(e.target.value); setIndex(i); setForm(blankCriterion(i)); setMax(''); setError('') }}>{rubric.map(([name], i) => <option key={name} value={i}>{i + 1}. {name} · máximo {table.maxima[i]}</option>)}</Select>
    {!locked && <form className="flex flex-wrap items-end gap-4" onSubmit={e => { e.preventDefault(); const value = Number(max); if (!Number.isFinite(value) || value <= 0 || table.criteria.some(c => c.rubric === index && (c.cap > value || c.groupCap > value))) { setError('El máximo debe ser positivo y cubrir sus criterios.'); return } update({ ...table, maxima: table.maxima.map((m, i) => i === index ? value : m) }, 'Modificar máximo de rubro'); setMessage('Máximo guardado. La suma debe ser 100 para publicar.'); setError('') }}><Input label="Nuevo máximo del rubro" type="number" step="any" min={0} required value={max} onChange={e => setMax(e.target.value)} /><Button type="submit">Guardar máximo</Button></form>}
    <div className="overflow-x-auto"><table className="data-table"><caption className="sr-only">Criterios del rubro seleccionado</caption><thead><tr><th scope="col">Criterio / subítem</th><th scope="col">Unidad / tope</th><th scope="col">Restricciones</th><th scope="col">Acción</th></tr></thead><tbody>{table.criteria.filter(c => c.rubric === index).map(c => <tr key={c.id}><th scope="row">{c.name}<p className="ui-muted">{c.subitem}</p></th><td>{c.unit} / {c.cap}<p>Bonificación: {c.bonus}</p></td><td>{c.exclusive ? 'Excluyente. ' : ''}{c.restriction || 'Sin regla adicional.'}</td><td><Button variant="secondary" disabled={locked} onClick={() => { setForm({ ...c }); setMessage(''); setError('') }}>Editar</Button></td></tr>)}</tbody></table></div>
    {!table.criteria.some(c => c.rubric === index) && <Notice>No hay criterios configurados en este rubro para esta versión.</Notice>}
  </Panel><Panel className="ui-stack"><h2>{table.criteria.some(c => c.id === form.id) ? 'Modificar criterio' : 'Agregar criterio'}</h2><form className="ui-stack" onSubmit={e => {
    e.preventDefault(); if (locked) return
    const next = { ...table, criteria: [...table.criteria.filter(c => c.id !== form.id), form] }
    const issues = tableIssues(next)
    const criterionIssues = issues.filter(issue => !issue.startsWith('La tabla debe'))
    if (criterionIssues.length) { setError(criterionIssues.join(' ')); return }
    if (!update(next, 'Guardar criterio de calificación')) return
    setMessage('Criterio guardado en el borrador.'); setError(''); setForm(blankCriterion(index))
  }}><fieldset className="m-0 min-w-0 border-0 p-0" disabled={locked}><div className="grid gap-4 md:grid-cols-2">
    <Select label="Subítem" required value={criterionItem(form)?.id ?? ''} onChange={e => { const item = getRecordItem(e.target.value); setForm({ ...form, itemId: item?.id, subitem: item?.name ?? '' }) }}><option value="">Seleccionar ítem o subítem</option>{recordItems.filter(item => item.rubric === form.rubric && !childItems(item.id).length).map(item => <option key={item.id} value={item.id}>{item.parentId ? `${getRecordItem(item.parentId)?.name} / ${item.name}` : item.name}</option>)}</Select><Input label="Criterio" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
    <Input label="Puntaje unitario" type="number" min={0} step="any" required value={form.unit} onChange={e => setForm({ ...form, unit: Number(e.target.value) })} /><Input label="Tope del criterio" type="number" min={0} max={table.maxima[index]} step="any" required value={form.cap} onChange={e => setForm({ ...form, cap: Number(e.target.value) })} />
    <Input label="Grupo de acumulación o exclusión" required hint="Criterios con el mismo grupo comparten un tope." value={form.group} onChange={e => setForm({ ...form, group: e.target.value })} /><Input label="Tope del grupo" type="number" min={0} max={table.maxima[index]} step="any" required value={form.groupCap} onChange={e => setForm({ ...form, groupCap: Number(e.target.value) })} />
    <Input label="Bonificación por unidad" type="number" min={0} step="any" required value={form.bonus} onChange={e => setForm({ ...form, bonus: Number(e.target.value) })} /><Select label="Aplicación del grupo" value={String(form.exclusive)} onChange={e => setForm({ ...form, exclusive: e.target.value === 'true' })}><option value="false">Acumulativo</option><option value="true">Excluyente: tomar el mayor</option></Select>
  </div><Textarea label="Restricción y documentación requerida" value={form.restriction} onChange={e => setForm({ ...form, restriction: e.target.value })} /><div className="mt-4 flex flex-wrap gap-3"><Button type="submit">Guardar criterio</Button><Button variant="secondary" onClick={() => setForm(blankCriterion(index))}>Nuevo criterio</Button></div></fieldset></form></Panel>
    {error && <Notice tone="danger">{error}</Notice>}{message && <Notice tone="success">{message}</Notice>}
  </div>
}

function Processes({ state, save, actor }: AdminProps) {
  const blank = (): Process => ({ id: crypto.randomUUID(), code: '', faculty: '', type: 'Ratificación', start: '', end: '', resolution: '', tableId: state.tables.find(t => t.status === 'Vigente')?.id ?? '', status: 'Abierta' })
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const existing = state.processes.find(p => p.id === form.id)
  return <div className="ui-stack"><Panel className="ui-stack"><h2>Buscar convocatoria</h2><Input label="Código, facultad o estado" type="search" value={query} onChange={e => setQuery(e.target.value)} />{state.processes.filter(p => `${p.code} ${p.faculty} ${p.status}`.toLowerCase().includes(query.toLowerCase())).map(p => <Panel className="ui-stack" key={p.id}><div className="section-heading"><div><h3>{p.code} · {p.faculty}</h3><p>{p.type} · {p.start} a {p.end}</p></div><Badge tone={p.status === 'Abierta' ? 'success' : 'neutral'}>{p.status}</Badge></div><p>{p.resolution}</p><p className="ui-muted">Tabla: {state.tables.find(t => t.id === p.tableId)?.name}</p><Button variant="secondary" onClick={() => { setForm({ ...p }); setMessage(''); setError('') }}>Consultar y cambiar estado</Button></Panel>)}<Button variant="secondary" onClick={() => { setForm(blank()); setError(''); setMessage('') }}>Nueva convocatoria</Button></Panel>
    <Panel className="ui-stack"><h2>{existing ? 'Estado del proceso' : 'Registrar convocatoria'}</h2><form className="ui-stack" onSubmit={e => {
      e.preventDefault(); setError(''); setMessage('')
      if (existing) {
        if (existing.status === form.status) { setError('Selecciona un estado diferente para guardar el cambio.'); return }
        try { save(audit({ ...state, processes: state.processes.map(p => p.id === form.id ? { ...p, status: form.status } : p) }, actor.name, `Cambiar estado: ${existing.status} → ${form.status}`, form.code)) }
        catch (cause) { setError((cause as Error).message); return }
      } else {
        const issues = processIssues(form, state); if (issues.length) { setError(issues.join(' ')); return }
        try { save(audit({ ...state, processes: [...state.processes, form] }, actor.name, 'Registrar convocatoria', form.code)) }
        catch (cause) { setError((cause as Error).message); return }
      }
      setMessage('Convocatoria guardada.')
    }}><fieldset className="m-0 min-w-0 border-0 p-0" disabled={!!existing}><div className="grid gap-4 md:grid-cols-2"><Input label="Código de convocatoria" required value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} /><Input label="Facultad" required value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })} /><Select label="Tipo de proceso" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Process['type'] })}><option>Ratificación</option><option>Promoción</option></Select><Input label="Resolución de autorización" required value={form.resolution} onChange={e => setForm({ ...form, resolution: e.target.value })} /><Input label="Fecha de apertura" type="date" required value={form.start} onInput={e => setForm({ ...form, start: e.currentTarget.value })} /><Input label="Fecha de cierre" type="date" required value={form.end} onInput={e => setForm({ ...form, end: e.currentTarget.value })} /><Select label="Versión de tabla" required value={form.tableId} onChange={e => setForm({ ...form, tableId: e.target.value })}>{state.tables.filter(t => t.status === 'Vigente').map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select></div></fieldset>
    <Select label="Estado" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Process['status'] })}>{['Abierta', 'En evaluación', 'Cerrada'].map(s => <option key={s}>{s}</option>)}</Select><Button type="submit">{existing ? 'Guardar estado' : 'Registrar convocatoria'}</Button></form>{error && <Notice tone="danger">{error}</Notice>}{message && <Notice tone="success">{message}</Notice>}</Panel></div>
}

export function AdminScreens({ view, ...props }: AdminProps & { view: AdminView }) {
  const [query, setQuery] = useState('')
  if (view === 'usuarios') return <Users {...props} />
  if (view === 'tabla') return props.state.tables.length ? <Tables {...props} /> : <EmptyState title="Sin tablas de calificación">No hay versiones de tabla disponibles.</EmptyState>
  if (view === 'procesos') return <Processes {...props} />
  const entries = props.state.activity.filter(a => `${a.actor} ${a.operation} ${a.object}`.toLowerCase().includes(query.trim().toLowerCase())).slice().reverse()
  return <Panel className="ui-stack"><h2>Operaciones registradas</h2><Input label="Buscar por responsable, operación u objeto" type="search" value={query} onChange={e => setQuery(e.target.value)} />{entries.map(entry => <div className="border-b border-[var(--color-border)] py-3" key={entry.id}><strong>{entry.operation}</strong><p>{entry.object}</p><p className="ui-muted">{entry.actor} · {new Date(entry.at).toLocaleString('es-PE')}</p></div>)}{!entries.length && <EmptyState title="Sin operaciones para mostrar">Los cambios confirmados aparecerán aquí con su responsable y fecha.</EmptyState>}</Panel>
}
