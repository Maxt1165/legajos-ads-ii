import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Api } from '../../api/client'
import type { Docente, Rol, Usuario } from '../../api/contracts'
import { Button, FormFeedback, Input, Notice, Select } from '../../components/ui'
import { userDraft, userInput, validateUser } from './userForm'
import type { UserErrors } from './userForm'

type Props = {
  api: Api; user: Usuario | null; actorId: string; roles: Rol[]; teachers: Docente[]
  onSaved: (user: Usuario) => Promise<void>; onCancel: () => void; onBusyChange: (busy: boolean) => void; onDirty: () => void
}
export function UserForm({ api, user, actorId, roles, teachers, onSaved, onCancel, onBusyChange, onDirty }: Props) {
  const [draft, setDraft] = useState(() => userDraft(user))
  const [errors, setErrors] = useState<UserErrors>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const self = String(user?.id) === actorId
  const teacher = teachers.find(value => String(value.id) === draft.teacherId)
  function field<K extends keyof typeof draft>(key: K, value: typeof draft[K]) {
    onDirty()
    setDraft(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: undefined }))
    setError('')
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (lock.current) return
    onDirty()
    const form = event.currentTarget
    const nextErrors = validateUser(draft, user, actorId, roles, teachers)
    setErrors(nextErrors)
    setError('')
    if (Object.keys(nextErrors).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    lock.current = true
    setBusy(true)
    onBusyChange(true)
    try {
      const body = userInput(draft)
      const saved = user ? await api.actualizarUsuario(user.id, body) : await api.crearUsuario(body)
      setDraft(userDraft(saved))
      await onSaved(saved)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo guardar el usuario.') }
    finally { lock.current = false; setBusy(false); onBusyChange(false) }
  }
  return <form className="ui-stack" onSubmit={submit} noValidate aria-busy={busy}>
    <fieldset disabled={busy} className="user-form-fields ui-stack">
      <legend className="sr-only">Datos de la cuenta</legend>
      <Input label="Nombre de usuario" name="username" autoComplete="off" required value={draft.username}
        hint="Un identificador sin espacios o un correo @unp.edu.pe. El nombre mostrado se obtiene del docente vinculado."
        error={errors.username} onChange={event => field('username', event.target.value)} />
      <Select label="Rol de la cuenta" required value={draft.role} disabled={self} error={errors.role}
        onChange={event => field('role', event.target.value)}>
        <option value="">Seleccionar rol</option>{roles.map(role => <option key={role.id} value={role.nombre}>{role.nombre}</option>)}
      </Select>
      <Select label="Estado de la cuenta" value={String(draft.active)} disabled={self} error={errors.active}
        onChange={event => field('active', event.target.value === 'true')}>
        <option value="true">Activo</option><option value="false">Inactivo</option>
      </Select>
      {self && <p className="ui-muted">Tu propia cuenta debe permanecer activa y conservar el rol de administrador.</p>}
      <Select label="Docente vinculado" required={draft.role === 'Docente'} value={draft.teacherId} error={errors.teacherId}
        hint="Obligatorio para el portal docente; opcional para las demás cuentas."
        onChange={event => field('teacherId', event.target.value)}>
        <option value="">Sin docente vinculado</option>{teachers.map(value => <option key={value.id} value={value.id}>
          {value.nombres} {value.apellidos} · {value.departamento}
        </option>)}
      </Select>
      {!teachers.length && <Notice>No hay docentes registrados para vincular. Solicita su registro antes de crear una cuenta con rol Docente.</Notice>}
      {teacher && <div className="ui-stack"><strong>{teacher.nombres} {teacher.apellidos}</strong>
        <p className="ui-muted">{teacher.correo_institucional} · {teacher.categoria} · {teacher.departamento}</p>
      </div>}
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Input label={user ? 'Nueva contraseña' : 'Contraseña inicial'} type="password" name="new-password" autoComplete="new-password"
          required={!user} minLength={8} value={draft.password} error={errors.password}
          hint={user ? 'Déjala vacía para conservar la contraseña actual.' : 'Al menos 8 caracteres.'}
          onChange={event => field('password', event.target.value)} />
        <Input label="Confirmar contraseña" type="password" name="confirm-password" autoComplete="new-password"
          required={!user || !!draft.password} value={draft.confirmation} error={errors.confirmation}
          onChange={event => field('confirmation', event.target.value)} />
      </div>
      {user && (!draft.active || draft.password) && <Notice>
        {self ? 'Al cambiar tu contraseña tendrás que iniciar sesión de nuevo.' : 'Este cambio cerrará las sesiones abiertas de la cuenta.'}
      </Notice>}
      <div className="ui-inline">
        <Button type="submit">{busy ? 'Guardando…' : user ? 'Guardar cambios' : 'Registrar usuario'}</Button>
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
      </div>
    </fieldset>
    <FormFeedback error={error} />
  </form>
}
