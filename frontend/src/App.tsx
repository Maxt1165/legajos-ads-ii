import type { ApplicationStore } from './app/store'
import { disconnectedStore } from './app/store'
import { WorkspaceApp } from './app/WorkspaceApp'
import type { SessionGateway } from './auth/session'
import { SessionProvider } from './auth/SessionProvider'

export default function App({ store = disconnectedStore, gateway }: { store?: ApplicationStore; gateway?: SessionGateway }) {
  return <SessionProvider gateway={gateway}><WorkspaceApp {...store} /></SessionProvider>
}
