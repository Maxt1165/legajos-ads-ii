import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Notice } from '../components/ui'
import type { Session, SessionGateway } from './session'
import { resolveSession } from './session'

import { SessionContext } from './context'
import { Login } from './Login'
export function SessionProvider({ children, gateway }: { children: ReactNode; gateway?: SessionGateway }) {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    let mounted = true
    if (!gateway) return
    gateway.restore().then(value => { if (mounted) { setSession(value); setStatus('ready') } }).catch(() => { if (mounted) setStatus('error') })
    return () => { mounted = false }
  }, [gateway])
  const resolved = resolveSession(session)
  if (!gateway) return <Login />
  if (status === 'loading') return <main className="workspace-content">
    <Notice>Cargando espacio de trabajo…</Notice>
  </main>
  if (status === 'error') return <main className="workspace-content">
    <Notice tone="danger">No se pudo recuperar la sesión. Recarga la aplicación para volver a intentarlo.</Notice>
  </main>
  if (!resolved) return <Login signIn={async (email, password, remember) => {
    const next = await gateway.signIn(email, password, remember)
    if (!resolveSession(next)) throw new Error('Tu cuenta no tiene permisos de acceso.')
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
  return <SessionContext.Provider value={{ ...resolved, signOut }}>{children}
  </SessionContext.Provider>
}
