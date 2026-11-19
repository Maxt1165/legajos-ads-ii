import { ApiError } from '../api/client.ts'
import type { Api } from '../api/client.ts'
import type { UsuarioAutenticado } from '../api/contracts.ts'
import type { Role } from '../features/admin/model.ts'
import type { Session, SessionGateway } from './session.ts'

const roles: Role[] = ['Administrador', 'Docente', 'Comisión de Evaluación']
function session(value: UsuarioAutenticado): Session {
  if (!roles.includes(value.rol_activo as Role) || !Number.isInteger(value.usuario_id)) {
    throw new Error('El servidor devolvió una sesión inválida.')
  }
  const role = value.rol_activo as Role
  return {
    actor: {
      id: String(value.usuario_id), name: value.nombre, email: '', active: true, roles: [role],
      ...(value.docente_id == null ? {} : { teacherId: String(value.docente_id) }),
    },
    role,
  }
}
export function serverSession(api: Api): SessionGateway {
  return {
    async restore() {
      try { return session(await api.me()) }
      catch (error) { if (error instanceof ApiError && error.status === 401) return null; throw error }
    },
    async signIn(identity, password, remember) {
      await api.login(identity.trim().toLowerCase(), password, remember)
      // Login no devuelve el vínculo docente; /me es la identidad canónica.
      return session(await api.me())
    },
    signOut: () => api.logout(),
    onExpired: listener => api.onExpired(listener),
  }
}
