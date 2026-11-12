import type { Api } from './api/client'
import { ConnectedWorkspace } from './app/ConnectedWorkspace'
import type { ApplicationStore } from './app/store'
import { disconnectedStore } from './app/store'
import { WorkspaceApp } from './app/WorkspaceApp'
import type { SessionGateway } from './auth/session'
import { SessionProvider } from './auth/SessionProvider'

export default function App({ store = disconnectedStore, gateway, api }: { store?: ApplicationStore; gateway?: SessionGateway; api?: Api }) {
  return <SessionProvider gateway={gateway}>{api ? <ConnectedWorkspace api={api} /> : <WorkspaceApp {...store} />}</SessionProvider>
}
