import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Button, Notice } from '../components/ui'
import type { Session, SessionGateway } from './session'
import { resolveSession } from './session'
import { SessionContext } from './context'
import { Login } from './Login'

export function SessionProvider({ children, gateway }: { children: ReactNode; gateway?: SessionGateway }) {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [notice, setNotice] = useState('')
  const [logoutError, setLogoutError] = useState('')
  useEffect(() => {
    let mounted = true
    if (!gateway) return
    gateway.restore().then(value => { if (mounted) { setSession(value); setStatus('ready') } })
      .catch(() => { if (mounted) setStatus('error') })
    return () => { mounted = false }
  }, [gateway, attempt])
  useEffect(() => gateway?.onExpired?.(() => {
    setSession(null)
    if (session) setNotice('Tu sesión terminó. Ingresa de nuevo para continuar.')
    setStatus('ready')
  }), [gateway, session])
  const resolved = resolveSession(session)
  if (!gateway) return <Login />
  if (status === 'loading') return <main className="workspace-content"><Notice>Cargando espacio de trabajo…</Notice></main>
  if (status === 'error') return <main className="workspace-content ui-stack">
    <Notice tone="danger">No se pudo recuperar la sesión.</Notice>
    <Button onClick={() => { setStatus('loading'); setAttempt(value => value + 1) }}>Reintentar</Button>
  </main>
  if (!resolved) return <Login notice={notice} signIn={async (identity, password, remember) => {
    const next = await gateway.signIn(identity, password, remember)
    if (!resolveSession(next)) throw new Error('Tu cuenta no tiene permisos de acceso.')
    window.location.hash = '#/inicio'
    setNotice('')
    setLogoutError('')
    setSession(next)
  }} />
  const signOut = async () => {
    setLogoutError('')
    try {
      await gateway.signOut()
      setSession(null)
      setNotice('')
      window.location.hash = '#/login'
    } catch { setLogoutError('No se pudo cerrar la sesión. Inténtalo de nuevo.') }
  }
  const refresh = async () => {
    // Un restablecimiento de contraseña propia invalida la sesión en el backend.
    try { setSession(await gateway.restore()) }
    catch { setStatus('error') }
  }
  return <SessionContext.Provider value={{ ...resolved, signOut, refresh }}>
    {logoutError && <Notice tone="danger">{logoutError}</Notice>}
    {children}
  </SessionContext.Provider>
}
