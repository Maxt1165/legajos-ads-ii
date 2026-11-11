import { EmptyState } from '../../components/ui'
import { ActivityLog } from './ActivityLog'
import type { AdminView } from './model'
import { Processes } from './Processes'
import { Tables } from './Tables'
import type { AdminProps } from './types'
import { Users } from './Users'

export function AdminScreens({ view, ...props }: AdminProps & { view: AdminView }) {
  if (view === 'usuarios') return <Users {...props} />
  if (view === 'tabla') return props.state.tables.length ? <Tables {...props} /> : <EmptyState title="Sin tablas de calificación">No hay versiones de tabla disponibles.</EmptyState>
  if (view === 'procesos') return <Processes {...props} />
  return <ActivityLog entries={props.state.activity} />
}
