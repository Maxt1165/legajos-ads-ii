import type { Account, Role } from '../features/admin/model.ts'

export type Session = { actor: Account; role: Role }
/** Frontera de sesión independiente del transporte HTTP. */
export interface SessionGateway {
  restore(): Promise<Session | null>
  signIn(identity: string, password: string, remember: boolean): Promise<Session>
  signOut(): Promise<void>
  onExpired?(listener: () => void): () => void
}
export function resolveSession(session: Session | null): Session | null {
  if (!session?.actor.active || !session.actor.roles.includes(session.role)) return null
  return session
}
