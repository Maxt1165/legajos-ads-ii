import { useState } from 'react'
import { EmptyState, Input, Panel } from '../../components/ui'
import type { Activity } from './model'

export function ActivityLog({ entries: entriesSource }: { entries: Activity[] }) {
  const [query, setQuery] = useState('')
  const entries = entriesSource.filter(a => `${a.actor} ${a.operation} ${a.object}`.toLowerCase().includes(query.trim().toLowerCase())).slice().reverse()
  return <Panel className="ui-stack"><h2>Operaciones registradas</h2><Input label="Buscar por responsable, operación u objeto" type="search" value={query} onChange={e => setQuery(e.target.value)} />{entries.map(entry => <div className="border-b border-[var(--color-border)] py-3" key={entry.id}><strong>{entry.operation}</strong><p>{entry.object}</p><p className="ui-muted">{entry.actor} · {new Date(entry.at).toLocaleString('es-PE')}</p></div>)}{!entries.length && <EmptyState title="Sin operaciones para mostrar">Los cambios confirmados aparecerán aquí con su responsable y fecha.</EmptyState>}</Panel>
}
