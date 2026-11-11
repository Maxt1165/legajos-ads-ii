import { useState } from 'react'
import { Badge, Button, Checkbox, EmptyState, FormFeedback, Input, Panel, Select } from '../../components/ui'
import type { Account, Role } from './model'
import { audit } from './model'

import type { AdminProps } from './types'
const roles: Role[] = ['Docente', 'Comisión de Evaluación', 'Administrador']
const blankUser = (): Account => ({ id: crypto.randomUUID(), name: '', email: '', active: true, roles: ['Docente'] })
export function Users({ state, save, actor, teachers }: AdminProps) {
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
    <fieldset className="rounded-md border border-[var(--color-border)] p-4"><legend>Roles asignados (al menos uno)</legend><div className="flex flex-wrap gap-4">{roles.map(r => <Checkbox label={r} key={r} checked={form.roles.includes(r)} onChange={e => setForm({ ...form, roles: e.target.checked ? [...form.roles, r] : form.roles.filter(v => v !== r) })} />)}</div></fieldset>
    <Select label="Estado de cuenta" value={String(form.active)} onChange={e => setForm({ ...form, active: e.target.value === 'true' })}><option value="true">Activo</option><option value="false">Inactivo</option></Select>
    {form.roles.includes('Docente') && <Select label="Docente vinculado" required value={form.teacherId ?? ''} onChange={e => setForm({ ...form, teacherId: e.target.value || undefined })}><option value="">Seleccionar docente</option>{teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>}
    {form.roles.includes('Comisión de Evaluación') && <Select label="Departamento asignado" required value={form.department ?? ''} onChange={e => setForm({ ...form, department: e.target.value })}><option value="">Seleccionar departamento</option>{[...new Set(teachers.map(t => t.department))].map(department => <option key={department}>{department}</option>)}</Select>}
    <div className="ui-inline"><Button type="submit">{existing ? 'Guardar cambios' : 'Registrar usuario'}</Button><Button variant="secondary" onClick={() => { setForm(blankUser()); setError(''); setMessage('Formulario limpiado.') }}>Cancelar</Button></div></form><FormFeedback error={error} message={message} /></Panel></div>
}

