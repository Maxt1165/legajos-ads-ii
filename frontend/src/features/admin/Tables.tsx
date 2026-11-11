import { useState } from 'react'
import { Badge, Button, FormFeedback, Input, Notice, Panel, Select, TableContainer, Textarea } from '../../components/ui'
import { rubric } from '../evaluation/model'
import { childItems, getRecordItem, recordItems } from '../records/items'
import type { Criterion, TableVersion } from './model'
import { audit, tableIssues } from './model'
import { criterionItem } from './relations'

import type { AdminProps } from './types'
const blankCriterion = (index: number): Criterion => ({ id: crypto.randomUUID(), rubric: index, name: '', subitem: '', unit: 0, cap: rubric[index][1], group: '', groupCap: rubric[index][1], exclusive: false, bonus: 0, restriction: '' })

export function Tables({ state, save, actor }: AdminProps) {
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
    <TableContainer label="Criterios del rubro, tabla desplazable"><table className="data-table"><caption className="sr-only">Criterios del rubro seleccionado</caption><thead><tr><th scope="col">Criterio / subítem</th><th scope="col">Unidad / tope</th><th scope="col">Restricciones</th><th scope="col">Acción</th></tr></thead><tbody>{table.criteria.filter(c => c.rubric === index).map(c => <tr key={c.id}><th scope="row">{c.name}<p className="ui-muted">{c.subitem}</p></th><td>{c.unit} / {c.cap}<p>Bonificación: {c.bonus}</p></td><td>{c.exclusive ? 'Excluyente. ' : ''}{c.restriction || 'Sin regla adicional.'}</td><td><Button variant="secondary" disabled={locked} onClick={() => { setForm({ ...c }); setMessage(''); setError('') }}>Editar</Button></td></tr>)}</tbody></table></TableContainer>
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
    <FormFeedback error={error} message={message} />
  </div>
}

