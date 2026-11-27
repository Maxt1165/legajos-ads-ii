import { useCallback, useEffect, useRef, useState } from 'react'
import type { Api } from '../../api/client'
import type { Usuario } from '../../api/contracts'
import { useSession } from '../../auth/context'
import { Badge, Button, EmptyState, FormFeedback, Input, Notice, Panel, Select } from '../../components/ui'
import { useRemote } from '../../hooks/useRemote'
import { UserForm } from './UserForm.tsx'

export function ConnectedUsers({ api }: { api: Api }) {
  const { actor, refresh } = useSession()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [filter, setFilter] = useState({ query: '', role: '' })
  const loadUsers = useCallback(() => api.usuarios(filter.query, filter.role), [api, filter])
  const users = useRemote(loadUsers)
  const roles = useRemote(api.roles)
  const teachers = useRemote(api.docentes)
  const loadFaculties = useCallback(() => api.all('facultades'), [api])
  const loadDepartments = useCallback(() => api.all('departamentos'), [api])
  const faculties = useRemote(loadFaculties)
  const departments = useRemote(loadDepartments)
  const [selected, setSelected] = useState<Usuario | null>(null)
  const [editor, setEditor] = useState(false)
  const [revision, setRevision] = useState(0)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!editor) return
    const element = dialog.current
    const previous = document.activeElement as HTMLElement | null
    element?.showModal()
    return () => { element?.close(); previous?.focus() }
  }, [editor])
  const editorTitle = useRef<HTMLHeadingElement>(null)
  const newButton = useRef<HTMLButtonElement>(null)
  function edit(user: Usuario | null) {
    setSelected(user)
    setEditor(true)
    setRevision(value => value + 1)
    setMessage('')
    requestAnimationFrame(() => editorTitle.current?.focus())
  }
  function close() {
    setEditor(false)
    setMessage('')
  }
  return <div className="ui-stack">
    <Panel className="ui-stack" aria-labelledby="users-search-title">
      <div className="panel-header-row">
        <h2 id="users-search-title">Buscar usuarios y roles</h2>
        <Button variant="ghost" className="icon-button" disabled={saving || users.loading}
          aria-label="Actualizar listado" title="Actualizar listado" onClick={users.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <form className="users-search-row" onSubmit={event => { event.preventDefault(); setFilter({ query, role }) }}>
        <Input label="Nombre, usuario o correo institucional" type="search" value={query} disabled={saving}
          onChange={event => setQuery(event.target.value)} />
        <Select label="Filtrar por rol" value={role} disabled={saving || !roles.data} onChange={event => setRole(event.target.value)}>
          <option value="">Todos los roles</option>{roles.data?.map(value => <option key={value.id} value={value.nombre}>{value.nombre}</option>)}
        </Select>
        <div className="users-search-actions">
          <Button type="submit" className="icon-button" disabled={saving} aria-label="Buscar" title="Buscar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </Button>
          <Button variant="danger" className="icon-button" disabled={saving} aria-label="Limpiar filtros" title="Limpiar filtros" onClick={() => {
            setQuery(''); setRole(''); setFilter({ query: '', role: '' })
          }}>
            <span aria-hidden="true">✕</span>
          </Button>
          <Button ref={newButton} variant="secondary" disabled={saving} onClick={() => edit(null)}>+ Añadir</Button>
        </div>
      </form>
      <div className="ui-stack" aria-busy={users.loading}>
        {users.loading && <Notice>Cargando usuarios…</Notice>}
        {users.error && <><Notice tone="danger">{users.error}</Notice><Button variant="secondary" onClick={users.reload}>Reintentar consulta</Button></>}
        {users.data && <>
          <p className="ui-muted" role="status">{users.data.length} {users.data.length === 1 ? 'usuario encontrado' : 'usuarios encontrados'}</p>
          {users.data.map(user => <div className="dashboard-row" key={user.id}>
            <div className="user-list-details"><strong>{user.nombre}</strong>
              <p className="ui-muted">{user.nombre_usuario} · {user.rol}</p>
              {user.correo_institucional && user.correo_institucional !== user.nombre_usuario && <p>{user.correo_institucional}</p>}
              <Badge tone={user.activo ? 'success' : 'neutral'}>{user.activo ? 'Activo' : 'Inactivo'}</Badge>
            </div>
            <Button variant="secondary" disabled={saving} aria-label={`Editar usuario ${user.nombre_usuario}`} onClick={() => edit(user)}>Editar usuario</Button>
          </div>)}
          {!users.data.length && <EmptyState title="No se encontraron usuarios">Cambia la búsqueda o registra una cuenta.</EmptyState>}
        </>}
      </div>
    </Panel>
    <FormFeedback message={!editor ? message : undefined} />
    {(roles.error || teachers.error) && <Panel className="ui-stack">
      {roles.error && <><Notice tone="danger">No se pudieron cargar los roles: {roles.error}</Notice><Button variant="secondary" onClick={roles.reload}>Reintentar roles</Button></>}
      {teachers.error && <><Notice tone="danger">No se pudieron cargar los docentes: {teachers.error}</Notice><Button variant="secondary" onClick={teachers.reload}>Reintentar docentes</Button></>}
    </Panel>}
    {editor && <dialog ref={dialog} className="user-dialog" aria-labelledby="user-editor-title" aria-busy={saving}
      onCancel={event => { event.preventDefault(); if (!saving) close() }}>
      <div className="ui-stack">
      <Button variant="ghost" disabled={saving} onClick={close}>Cerrar</Button>
      <h2 id="user-editor-title" ref={editorTitle} tabIndex={-1}>{selected ? 'Modificar usuario' : 'Registrar usuario'}</h2>
      <FormFeedback message={message} />
      {roles.loading || teachers.loading ? <Notice>Cargando roles y docentes…</Notice>
        : roles.data && teachers.data ? <UserForm key={`${selected?.id ?? 'new'}-${revision}`} api={api} user={selected} actorId={actor.id}
          roles={roles.data} teachers={teachers.data} faculties={faculties.data} departments={departments.data} onCancel={close} onBusyChange={setSaving} onDirty={() => setMessage('')}
          onSaved={async saved => {
            setMessage(selected ? 'Usuario actualizado.' : 'Usuario registrado.')
            setSelected(saved)
            setEditor(false)
            users.reload()
            if (String(saved.id) === actor.id) await refresh()
          }} />
        : <div className="ui-stack"><Notice>No se puede editar hasta recuperar los roles y docentes.</Notice><Button onClick={() => { roles.reload(); teachers.reload() }}>Reintentar carga</Button></div>}
    </div></dialog>}
  </div>
}
