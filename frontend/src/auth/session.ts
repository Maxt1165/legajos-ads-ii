import type { Account, Role } from '../features/admin/model.ts'

export type Session = { accountId: string; role: Role }
/** Sustituir este adaptador por la sesión del servidor al incorporar el login. */
export interface SessionGateway {
  readonly mode: 'demo' | 'server'
  restore(): Promise<Session | null>
  switchAccount(session: Session): Promise<void>
}
const key = 'legajos-demo-session-v1'
export const demoSessionGateway: SessionGateway = {
  mode: 'demo',
  async restore() {
    try { const value = JSON.parse(localStorage.getItem(key) ?? 'null'); return value && typeof value.accountId === 'string' && typeof value.role === 'string' ? value : null }
    catch { return null }
  },
  async switchAccount(session) {
    try { localStorage.setItem(key, JSON.stringify(session)) } catch { /* El modo demo sigue disponible en memoria. */ }
  },
}
export function resolveSession(session: Session | null, accounts: Account[], allowDemoFallback = true) {
  const actor = accounts.find(a => a.id === session?.accountId && a.active && a.roles.length) ?? (allowDemoFallback ? accounts.find(a => a.id === 'U-002' && a.active && a.roles.length) ?? accounts.find(a => a.active && a.roles.length) : undefined)
  if (!actor) return null
  if (!allowDemoFallback && (!session || !actor.roles.includes(session.role))) return null
  const role = session && actor.roles.includes(session.role) ? session.role : actor.roles[0]
  return { actor, role }
}
