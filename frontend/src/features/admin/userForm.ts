import type { Docente, Rol, Usuario, UsuarioEntrada } from '../../api/contracts.ts'

export type UserDraft = {
  username: string; password: string; confirmation: string; role: string; active: boolean; teacherId: string
}
export function userDraft(user: Usuario | null): UserDraft {
  return {
    username: user?.nombre_usuario ?? '', password: '', confirmation: '', role: user?.rol ?? '',
    active: user?.activo ?? true, teacherId: user?.docente_id == null ? '' : String(user.docente_id),
  }
}
export type UserErrors = Partial<Record<keyof UserDraft, string>>
export function validateUser(draft: UserDraft, user: Usuario | null, actorId: string, roles: Rol[], teachers: Docente[]): UserErrors {
  const errors: UserErrors = {}
  const username = draft.username.trim().toLowerCase()
  if (!/^(?:[^\s@]+|[^\s@]+@unp\.edu\.pe)$/.test(username)) errors.username = 'Ingresa un usuario sin espacios o un correo @unp.edu.pe.'
  if (!roles.some(role => role.nombre === draft.role)) errors.role = 'Selecciona un rol disponible.'
  if ((!user || draft.password) && [...draft.password].length < 8) errors.password = 'La contraseña debe tener al menos 8 caracteres.'
  if (draft.password !== draft.confirmation) errors.confirmation = 'Las contraseñas no coinciden.'
  if ((draft.role === 'Docente' || draft.teacherId) && !teachers.some(teacher => String(teacher.id) === draft.teacherId)) {
    errors.teacherId = 'Selecciona un docente disponible.'
  }
  if (String(user?.id) === actorId) {
    if (draft.role !== 'Administrador') errors.role = 'No puedes retirar tu propio rol de administrador.'
    if (!draft.active) errors.active = 'No puedes desactivar tu propia cuenta.'
  }
  return errors
}
export function userInput(draft: UserDraft): UsuarioEntrada {
  return {
    nombre_usuario: draft.username.trim().toLowerCase(), password: draft.password || null,
    rol: draft.role, activo: draft.active, docente_id: draft.teacherId ? Number(draft.teacherId) : null,
  }
}
