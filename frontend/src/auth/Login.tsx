import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Input, Notice, Panel } from '../components/ui'
import '../styles/login.css'

export function Login({ signIn }: { signIn?: (email: string, password: string, remember: boolean) => Promise<void> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [help, setHelp] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !signIn) return
    setSubmitted(true)
    setError('')
    if (!email.trim() || !password || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      event.currentTarget.querySelector<HTMLInputElement>(!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '[name="email"]' : '[name="password"]')?.focus()
      return
    }
    setBusy(true)
    try { await signIn(email, password, remember) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Servicio no disponible. Inténtalo más tarde.') }
    finally { setBusy(false) }
  }
  return <main className="login-page min-h-screen flex items-center justify-center p-4 sm:p-8">
    <Panel glass className="login-card ui-stack" aria-labelledby="login-title">
      <div className="ui-inline">
        <span className="brand-symbol" aria-hidden="true">L</span>
        <div><strong>Legajos</strong><p className="ui-muted">Universidad Nacional de Piura</p></div>
      </div>
      <div><h1 id="login-title">Iniciar sesión</h1><p className="ui-muted">Accede a tu espacio de trabajo.</p></div>
      {!signIn && <Notice>El acceso no está disponible por el momento.</Notice>}
      <form onSubmit={submit} noValidate className="ui-stack" aria-busy={busy}>
        <Input label="Correo electrónico" name="email" type="email" autoComplete="username" required
          value={email} onChange={event => { setEmail(event.target.value); setError('') }}
          error={submitted ? !email.trim() ? 'Ingresa tu correo electrónico.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'Ingresa un correo válido.' : undefined : undefined} />
        <Input label="Contraseña" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required
          value={password} onChange={event => { setPassword(event.target.value); setError('') }}
          error={submitted && !password ? 'Ingresa tu contraseña.' : undefined} />
        <div className="login-options">
          <label className="ui-inline"><input type="checkbox" checked={showPassword} onChange={event => setShowPassword(event.target.checked)} />Mostrar contraseña</label>
        </div>
        <div className="login-options">
          <label className="ui-inline"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} />Recuérdame</label>
          <Button variant="ghost" onClick={() => setHelp(!help)} aria-expanded={help} aria-controls="login-help">¿Olvidaste tu contraseña?</Button>
        </div>
        {help && <Notice id="login-help">Solicita al administrador de Legajos el restablecimiento de tu contraseña.</Notice>}
        {error && <Notice tone="danger">{error}</Notice>}
        <Button type="submit" disabled={busy || !signIn}>{busy ? 'Ingresando…' : 'Ingresar'}</Button>
      </form>
    </Panel>
  </main>
}
