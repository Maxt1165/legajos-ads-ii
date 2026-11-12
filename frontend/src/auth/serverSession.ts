import { ApiError } from '../api/client.ts'
import type { Api } from '../api/client.ts'
import type { Role } from '../features/admin/model.ts'
import type { Session, SessionGateway } from './session.ts'
const roles: Role[] = ['Administrador', 'Docente', 'Comisión de Evaluación']
function session(id: string, name: string, active: string, assigned: string[]): Session {
  if (!roles.includes(active as Role) || !assigned.includes(active)) throw new Error('El servidor devolvió un rol de sesión inválido.')
  return { actor: { id, name, email: '', active: true, roles: assigned.filter((role): role is Role => roles.includes(role as Role)) }, role: active as Role }
}
export function serverSession(api: Api): SessionGateway {
  return {
    async restore() {
      try { const value = await api.me(); return session(value.usuario_id, value.nombre, value.rol_activo, value.roles) }
      catch (error) { if (error instanceof ApiError && error.status === 401) return null; throw error }
    },
    async signIn(email, password, remember) {
      const value = await api.login(email.trim(), password, remember)
      return session(value.usuario.id, value.usuario.nombre, value.rol_activo, value.roles)
    },
    signOut: () => api.logout(),
  }
}
