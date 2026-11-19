import { useCallback, useEffect, useRef, useState } from 'react'

/** El loader debe ser estable. Descarta respuestas de consultas anteriores y desmontadas. */
export function useRemote<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<{
    load: () => Promise<T>; attempt: number; data?: T; error?: string
  } | null>(null)
  const pendingReload = useRef(false)
  useEffect(() => {
    let current = true
    load().then(data => {
      if (current) { pendingReload.current = false; setState({ load, attempt, data }) }
    }).catch(error => {
      if (current) { pendingReload.current = false; setState({ load, attempt, error: error instanceof Error ? error.message : 'No se pudo cargar la información.' }) }
    })
    return () => { current = false }
  }, [load, attempt])
  const active = state?.load === load && state.attempt === attempt ? state : null
  const reload = useCallback(() => {
    if (pendingReload.current) return
    pendingReload.current = true
    setAttempt(value => value + 1)
  }, [])
  return {
    data: active?.data,
    error: active?.error,
    loading: active === null,
    reload,
  }
}
