import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { demoSessionGateway, resolveSession } from './session'
import type { Session, SessionGateway } from './session'
import type { Account, Role } from '../features/admin/model'
import { Notice } from '../components/ui'

import { SessionContext } from './context'
import { Login } from './Login'
export function SessionProvider({ accounts, children, gateway = demoSessionGateway }: { accounts: Account[]; children: ReactNode; gateway?: SessionGateway }) {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    let mounted = true
    gateway.restore().then(value => { if (mounted) { setSession(value); setStatus('ready') } }).catch(() => { if (mounted) setStatus('error') })
    return () => { mounted = false }
  }, [gateway])
  const resolved = resolveSession(session, accounts, false)
  if (status === 'loading') return <main className="workspace-content">
    <Notice>Cargando espacio de trabajo…</Notice>
  </main>
  if (status === 'error') return <main className="workspace-content">
    <Notice tone="danger">No se pudo recuperar la sesión. Recarga la aplicación para volver a intentarlo.</Notice>
  </main>
  if (!resolved) return <Login signIn={async (email, password, remember) => {
    const next = await gateway.signIn(email, password, accounts, remember)
    window.location.hash = '#/inicio'
    setSession(next)
  }} />
  const signOut = async () => {
    try {
      await gateway.signOut()
      setSession(null)
      window.location.hash = '#/login'
    } catch { setStatus('error') }
  }
  const switchProfile = async (accountId: string, requested?: Role) => {
    if (gateway.mode !== 'demo') return
    const actor = accounts.find(a => a.id === accountId && a.active)
    if (!actor) return
    const next = { accountId, role: requested && actor.roles.includes(requested) ? requested : actor.roles[0] }
    await gateway.switchAccount(next)
    setSession(next)
  }
  return <SessionContext.Provider value={{ ...resolved, isDemo: gateway.mode === 'demo', switchProfile, signOut }}>{children}
  </SessionContext.Provider>
}
