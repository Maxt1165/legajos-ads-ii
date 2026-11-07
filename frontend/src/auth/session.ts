import type { Account, Role } from '../features/admin/model.ts'

export type Session = { actor: Account; role: Role }
/** Frontend boundary, independent of the future HTTP/database representation. */
export interface SessionGateway {
  restore(): Promise<Session | null>
  signIn(email: string, password: string, remember: boolean): Promise<Session>
  signOut(): Promise<void>
}
export function resolveSession(session: Session | null): Session | null {
  if (!session?.actor.active || !session.actor.roles.includes(session.role)) return null
  return session
}
