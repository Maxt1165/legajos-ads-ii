import type { Account, Role } from '../features/admin/model.ts'

export type Session = { accountId: string; role: Role }
/** Adaptador de interfaz; sustituir por autenticación del servidor al integrar la API. */
export interface SessionGateway {
  readonly mode: 'demo' | 'server'
  restore(): Promise<Session | null>
  switchAccount(session: Session): Promise<void>
  signIn(email: string, password: string, accounts: Account[], remember: boolean): Promise<Session>
  signOut(): Promise<void>
}
const key = 'legajos-login-session-v1'
export function authenticateDemo(email: string, password: string, accounts: Account[]): Session {
  const actor = accounts.find(account => account.email.toLowerCase() === email.trim().toLowerCase())
  if (!actor) throw new Error('Usuario no encontrado.')
  if (password !== 'Legajos2026!') throw new Error('Contraseña incorrecta.')
  if (!actor.active || !actor.roles.length) throw new Error('Tu cuenta no tiene permisos de acceso. Contacta al administrador.')
  return { accountId: actor.id, role: actor.roles[0] }
}
export const demoSessionGateway: SessionGateway = {
  mode: 'demo',
  async restore() {
    try { const value = JSON.parse(sessionStorage.getItem(key) ?? localStorage.getItem(key) ?? 'null'); return value && typeof value.accountId === 'string' && typeof value.role === 'string' ? value : null }
    catch { return null }
  },
  async switchAccount(session) {
    const storage = localStorage.getItem(key) ? localStorage : sessionStorage
    storage.setItem(key, JSON.stringify(session))
  },
  async signIn(email, password, accounts, remember) {
    const session = authenticateDemo(email, password, accounts)
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
    ;(remember ? localStorage : sessionStorage).setItem(key, JSON.stringify(session))
    return session
  },
  async signOut() { localStorage.removeItem(key); sessionStorage.removeItem(key) },
}
export function resolveSession(session: Session | null, accounts: Account[], allowDemoFallback = true) {
  const actor = accounts.find(a => a.id === session?.accountId && a.active && a.roles.length) ?? (allowDemoFallback ? accounts.find(a => a.id === 'U-002' && a.active && a.roles.length) ?? accounts.find(a => a.active && a.roles.length) : undefined)
  if (!actor) return null
  if (!allowDemoFallback && (!session || !actor.roles.includes(session.role))) return null
  const role = session && actor.roles.includes(session.role) ? session.role : actor.roles[0]
  return { actor, role }
}
