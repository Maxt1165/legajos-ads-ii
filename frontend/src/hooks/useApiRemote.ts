import { useEffect } from 'react'
import type { Api } from '../api/client'
import { useRemote } from './useRemote'

/** Refresca también los selectores y paneles relacionados después de una escritura. */
export function useApiRemote<T>(api: Api, load: () => Promise<T>) {
  const remote = useRemote(load)
  useEffect(() => api.onChanged(remote.reload), [api, remote.reload])
  return remote
}
