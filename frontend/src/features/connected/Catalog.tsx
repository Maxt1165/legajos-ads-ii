import { useCallback, useMemo, useState } from 'react'
import type { Api } from '../../api/client'
import type { Json, Resource } from '../../api/resources'
import { Badge, Button, EmptyState, Panel, Select, TableContainer } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { RemoteStatus, ResourcePanel } from './RemotePanel'
import { rowLabel } from './schema'

const unitLabel = (u?: unknown) => u === '1' ? 'Año' : u === '2' ? 'Idioma' : 'Unidad'

const instructionLabels: Record<string, string> = {
  generales: 'Generales',
  documentacion: 'Documentación',
  regla_exclusion: 'Regla de exclusión',
  regla_bonificacion: 'Regla de bonificación',
}

function formatInstructionLabel(key: string): string {
  if (instructionLabels[key]) return instructionLabels[key]
  const spaced = key.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim()
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key
}

function extractInstructions(value: Json | undefined): Array<[string, string]> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return []
  const nested = value.instrucciones
  const source = nested && typeof nested === 'object' && !Array.isArray(nested) ? nested : value
  return Object.entries(source)
    .filter(([, text]) => text != null && String(text).trim() !== '')
    .map(([key, text]) => [formatInstructionLabel(key), String(text).trim()])
}

export function Catalog({ api, admin = false }: { api: Api; admin?: boolean }) {
  const load = useCallback(() => api.all('tablas'), [api])
  const tables = useApiRemote(api, load)
  const [tab, setTab] = useState<'actual' | 'gestionar'>('actual')
  const [selected, select] = useState('')
  const [catalogResource, setCatalogResource] = useState<Extract<Resource, 'tablas' | 'rubros' | 'subrubros' | 'items'>>('rubros')

  const sortedTables = useMemo(
    () => [...(tables.data ?? [])].sort((a, b) => Number(b.id) - Number(a.id)),
    [tables.data],
  )
  const defaultId = sortedTables[0] ? String(sortedTables[0].id) : ''
  const activeId = selected && sortedTables.some(t => String(t.id) === selected) ? selected : defaultId

  return <div className="ui-stack">
    {admin && (
      <nav className="task-tabs" aria-label="Secciones de tabla de calificaciones">
        <button type="button" aria-current={tab === 'actual' ? 'page' : undefined} onClick={() => setTab('actual')}>
          Tabla actual
        </button>
        <button type="button" aria-current={tab === 'gestionar' ? 'page' : undefined} onClick={() => setTab('gestionar')}>
          Gestionar tablas
        </button>
      </nav>
    )}

    {(!admin || tab === 'actual') && (
      <div className="ui-stack">
        <Panel className="ui-stack">
          <div className="panel-header-row">
            <h2>Catálogo de calificación</h2>
            <Button variant="ghost" className="icon-button" disabled={tables.loading} aria-label="Actualizar tablas" title="Actualizar tablas" onClick={tables.reload}>
              <span aria-hidden="true">↻</span>
            </Button>
          </div>
          <RemoteStatus {...tables} />
          {sortedTables.length > 0 && (
            <Select label="Tabla de calificación" value={activeId} onChange={e => select(e.target.value)}>
              {sortedTables.map(t => (
                <option key={t.id} value={t.id}>
                  {rowLabel(t)} · {t.activa ? 'Activa' : 'Histórica'}
                </option>
              ))}
            </Select>
          )}
          {tables.data?.length === 0 && <EmptyState title="No hay tablas registradas">Registra una tabla para definir sus criterios.</EmptyState>}
        </Panel>
        {activeId && <CatalogTree key={activeId} api={api} id={Number(activeId)} />}
      </div>
    )}

    {admin && tab === 'gestionar' && (
      <div className="ui-stack">
        <Panel className="ui-stack">
          <div className="panel-header-row">
            <h2>Historial de tablas de calificación</h2>
            <Button variant="ghost" className="icon-button" disabled={tables.loading} aria-label="Recargar historial de tablas" title="Recargar historial" onClick={tables.reload}>
              <span aria-hidden="true">↻</span>
            </Button>
          </div>
          <RemoteStatus {...tables} />
          {sortedTables.length > 0 ? (() => {
            const current = sortedTables.find(t => String(t.id) === activeId) ?? sortedTables[0]
            return (
              <div className="ui-stack">
                <Select label="Versión de tabla" value={activeId} onChange={e => select(e.target.value)}>
                  {sortedTables.map(t => (
                    <option key={t.id} value={t.id}>
                      #{t.id} · {rowLabel(t)} · {t.activa ? 'Activa' : 'Histórica'}
                    </option>
                  ))}
                </Select>
                {current && (
                  <div className="dashboard-row">
                    <div className="ui-stack">
                      <strong>#{current.id} · {String(current.resolucion ?? 'Sin resolución')}</strong>
                      <p className="ui-muted">
                        Vigencia: {String(current.fecha_creacion ?? current.fecha_en_vigencia ?? 'Sin registrar')}
                        {' · '}Cese: {String(current.fecha_actualizacion ?? current.fecha_cese ?? 'Vigente')}
                        {' · '}Mínimo: {String(current.puntaje_minimo ?? 55)} pts
                      </p>
                      <div>
                        <Badge tone={current.activa ? 'success' : 'neutral'}>
                          {current.activa ? 'Activa' : 'Histórica'}
                        </Badge>
                      </div>
                    </div>
                    <Button variant="ghost" onClick={() => setTab('actual')}>Ver catálogo</Button>
                  </div>
                )}
              </div>
            )
          })() : (
            !tables.loading && <EmptyState title="No hay tablas registradas">No hay versiones de tabla disponibles.</EmptyState>
          )}
        </Panel>

        <nav className="task-tabs" aria-label="Elementos del catálogo">
          {([
            ['rubros', 'Rubros'],
            ['subrubros', 'Subrubros'],
            ['items', 'Ítems'],
            ['tablas', 'Tablas'],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" aria-current={catalogResource === id ? 'page' : undefined} onClick={() => setCatalogResource(id)}>
              {label}
            </button>
          ))}
        </nav>
        <ResourcePanel key={catalogResource} resource={catalogResource} api={api} />
      </div>
    )}
  </div>
}

function CatalogTree({ api, id }: { api: Api; id: number }) {
  const load = useCallback(() => api.catalogo(id), [api, id])
  const remote = useApiRemote(api, load)
  return <div className="ui-stack">
    <RemoteStatus {...remote} />
    {remote.data && <>
      <Panel className="ui-stack">
        <div className="panel-header-row">
          <div>
            <h2>{String(remote.data.tabla.resolucion)}</h2>
            <p className="ui-muted">
              Vigencia desde: {String(remote.data.tabla.fecha_en_vigencia ?? 'Sin registrar')}
              {remote.data.tabla.fecha_cese ? ` · Cese: ${String(remote.data.tabla.fecha_cese)}` : ''}
            </p>
          </div>
          <div className="ui-inline">
            <Badge tone={remote.data.tabla.activa ? 'success' : 'neutral'}>
              {remote.data.tabla.activa ? 'Activa' : 'Histórica'}
            </Badge>
            <Badge tone="info">Puntaje mínimo: {String(remote.data.tabla.puntaje_minimo)} pts</Badge>
          </div>
        </div>
      </Panel>
      {remote.data.rubros.map(r => {
        const instructions = extractInstructions(r.instrucciones)
        return (
          <Panel key={r.id} className="ui-stack">
            <div className="panel-header-row">
              <h2>{r.numero}. {r.denominacion}</h2>
              <div className="ui-inline">
                <Badge tone="info">Máximo: {String(r.puntaje_maximo)} pts</Badge>
                <Badge tone="neutral">{r.modo_acumulacion ? 'Acumulativo' : 'Excluyente (mayor valor)'}</Badge>
              </div>
            </div>
            {instructions.length > 0 && (
              <details>
                <summary>Instrucciones del rubro</summary>
                <ul className="ui-stack">
                  {instructions.map(([label, text]) => (
                    <li key={label}><strong>{label}:</strong> {text}</li>
                  ))}
                </ul>
              </details>
            )}
          <TableContainer label={`Criterios del rubro ${r.numero}: ${r.denominacion}`}>
            <table className="data-table data-table--left">
              <caption className="sr-only">Subrubros e ítems del rubro {r.numero}</caption>
              <thead>
                <tr>
                  <th scope="col">Subrubro</th>
                  <th scope="col">Ítem / Criterio</th>
                  <th scope="col">Unidad</th>
                  <th scope="col">Puntaje unitario</th>
                  <th scope="col">Tope / Límite</th>
                  <th scope="col">Bonificación</th>
                </tr>
              </thead>
              <tbody>
                {r.subrubros.flatMap(s =>
                  s.items.length > 0
                    ? s.items.map((item, idx) => (
                        <tr key={`${s.id}-${item.id}`}>
                          <th scope="row">
                            {idx === 0 ? (
                              <div className="ui-stack">
                                <strong>{s.descripcion}</strong>
                                <p className="ui-muted">{s.modo_acumulacion ? 'Acumulativo' : 'Excluyente'}</p>
                                {extractInstructions(s.instrucciones).map(([label, text]) => (
                                  <p key={label} className="ui-muted">
                                    <strong>{label}:</strong> {text}
                                  </p>
                                ))}
                              </div>
                            ) : (
                              <span className="ui-muted">↳ {s.descripcion}</span>
                            )}
                          </th>
                          <td>{item.descripcion}</td>
                          <td>{unitLabel(item.unidad)}</td>
                          <td>{String(item.puntaje_por_unidad)} pts</td>
                          <td>{item.limite_aplicable != null ? `${String(item.limite_aplicable)} pts` : `Máx. ${String(s.puntaje_maximo)} pts`}</td>
                          <td>{item.bonificacion_por_unidad != null ? `+${String(item.bonificacion_por_unidad)} pts` : '—'}</td>
                        </tr>
                      ))
                    : [
                        <tr key={`sub-${s.id}`}>
                          <th scope="row">
                            <div className="ui-stack">
                              <strong>{s.descripcion}</strong>
                              <p className="ui-muted">{s.modo_acumulacion ? 'Acumulativo' : 'Excluyente'}</p>
                              {extractInstructions(s.instrucciones).map(([label, text]) => (
                                <p key={label} className="ui-muted">
                                  <strong>{label}:</strong> {text}
                                </p>
                              ))}
                            </div>
                          </th>
                          <td className="ui-muted">Presentación directa en el subrubro</td>
                          <td>Directo</td>
                          <td>Hasta {String(s.puntaje_maximo)} pts</td>
                          <td>Máx. {String(s.puntaje_maximo)} pts</td>
                          <td>—</td>
                        </tr>,
                      ],
                )}
              </tbody>
            </table>
          </TableContainer>
        </Panel>
        )
      })}
    </>}
  </div>
}
