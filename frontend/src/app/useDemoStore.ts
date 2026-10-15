import { useCallback, useRef, useState } from 'react'
import { createDemoState, demoStorageKey, isDemoState, migratePresentation, syncWorkspace } from './demo'
import type { DemoState } from './demo'

export function useDemoStore() {
  const [loaded] = useState(() => {
    try {
      const raw = localStorage.getItem(demoStorageKey)
      if (!raw) return { state: createDemoState(), notice: '' }
      const state: unknown = migratePresentation(JSON.parse(raw))
      if (!isDemoState(state)) throw new Error('Formato inválido')
      return { state: syncWorkspace(state), notice: '' }
    } catch { return { state: createDemoState(), notice: 'No se pudieron recuperar los datos guardados. Se cargó la información inicial.' } }
  })
  const [state, setState] = useState(loaded.state)
  const current = useRef(state)
  const [notice, setNotice] = useState(loaded.notice)
  const update = useCallback((change: (state: DemoState) => DemoState) => {
    const next = change(current.current)
    current.current = next
    setState(next)
    try { localStorage.setItem(demoStorageKey, JSON.stringify(next)); setNotice('') }
    catch { setNotice('No hay espacio o el almacenamiento está bloqueado. Los cambios se mantienen únicamente durante esta sesión.') }
  }, [])
  return { state, update, notice }
}
