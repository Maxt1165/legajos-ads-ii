import type { ApplicationState } from './state'
import { createEmptyState } from './state'

/** View state boundary. Supply persisted data and actions when the API is defined. */
export type ApplicationStore = {
  state: ApplicationState
  update: (change: (state: ApplicationState) => ApplicationState) => void
  notice: string
}
export const disconnectedStore: ApplicationStore = {
  state: createEmptyState(),
  update() { throw new Error('El servicio no está disponible. No se guardaron cambios.') },
  notice: '',
}
