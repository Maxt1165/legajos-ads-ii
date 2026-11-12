import { createContext, useContext } from 'react'
import type { Account, Role } from '../features/admin/model'

export const SessionContext = createContext<{
  actor: Account
  role: Role
  signOut: () => Promise<void>
  refresh: () => Promise<void>
} | null>(null)

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('Falta SessionProvider')
  return session
}
