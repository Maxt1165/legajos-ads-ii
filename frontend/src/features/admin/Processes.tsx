import { useState } from 'react'
import { Badge, Button, FormFeedback, Input, Panel, Select } from '../../components/ui'
import type { Process } from './model'
import { audit, processIssues } from './model'

import type { AdminProps } from './types'
export function Processes({ state, save, actor }: AdminProps) {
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
    <Select label="Estado" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Process['status'] })}>{['Abierta', 'En evaluación', 'Cerrada'].map(s => <option key={s}>{s}</option>)}</Select><Button type="submit">{existing ? 'Guardar estado' : 'Registrar convocatoria'}</Button></form><FormFeedback error={error} message={message} /></Panel></div>
}

