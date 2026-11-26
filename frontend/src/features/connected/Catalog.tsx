import { useCallback, useMemo, useState } from 'react'
import type { Api } from '../../api/client'
import type { Resource, Row, Subrubro } from '../../api/resources'
import { Badge, Button, EmptyState, Panel, Select, TableContainer } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { emptyRubricSelection } from './cascade.ts'
import type { RubricSelection } from './cascade.ts'
import { RubricFilters } from './CascadeFilters.tsx'
import { extractInstructions } from './meritForm'
import { RemoteStatus, ResourcePanel } from './RemotePanel'
import { rowLabel } from './schema'

const unitLabel = (u?: unknown) => u === '1' ? 'Año' : u === '2' ? 'Idioma' : 'Unidad'

function InstructionDetails({ title, instructions }: { title: string; instructions: Array<[string, string]> }) {
  if (!instructions.length) return null
  return (
    <details>
      <summary>{title}</summary>
      <ul className="ui-stack">
        {instructions.map(([label, text]) => (
          <li key={label}><strong>{label}:</strong> {text}</li>
        ))}
      </ul>
    </details>
  )
}

function SubrubroCell({ subrubro }: { subrubro: Subrubro }) {
  return (
    <div className="ui-stack">
      <strong>{subrubro.descripcion}</strong>
      <p className="ui-muted">{subrubro.modo_acumulacion ? 'Acumulativo' : 'Excluyente'}</p>
    </div>
  )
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
  const [rubric, setRubric] = useState<RubricSelection>(emptyRubricSelection)
  const rubros = remote.data?.rubros ?? []
  const subrubros: Row[] = rubros.flatMap(r => r.subrubros.map(s => ({ id: s.id, id_rubro: r.id, descripcion: s.descripcion })))
  const items: Row[] = rubros.flatMap(r => r.subrubros.flatMap(s => s.items.map(i => ({ id: i.id, id_sub_rubro: s.id, descripcion: i.descripcion }))))
  const visibleItems = (s: Subrubro) => rubric.item ? s.items.filter(i => String(i.id) === rubric.item) : s.items
  const visibleRubros = rubros
    .filter(r => !rubric.rubro || String(r.id) === rubric.rubro)
    .filter(r => !rubric.subrubro || r.subrubros.some(s => String(s.id) === rubric.subrubro))
    .filter(r => !rubric.item || r.subrubros.some(s => s.items.some(i => String(i.id) === rubric.item)))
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
      <Panel className="ui-stack">
        <RubricFilters rubros={rubros} subrubros={subrubros} items={items} value={rubric} onChange={setRubric} />
        {!visibleRubros.length && <EmptyState title="No hay criterios para mostrar">Ajusta los filtros de rubro, subrubro o ítem.</EmptyState>}
      </Panel>
      {visibleRubros.map(r => {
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
            <InstructionDetails title="Instrucciones del rubro" instructions={instructions} />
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
                {r.subrubros
                  .filter(s => !rubric.subrubro || String(s.id) === rubric.subrubro)
                  .filter(s => !rubric.item || s.items.some(i => String(i.id) === rubric.item))
                  .flatMap(s => {
                    const subInstructions = extractInstructions(s.instrucciones)
                    const hasSubInstructions = subInstructions.length > 0
                    const itemsRows = visibleItems(s).length > 0
                      ? visibleItems(s).map((item, idx) => (
                        <tr key={`${s.id}-${item.id}`}>
                          <th scope="row">
                            {!hasSubInstructions && idx === 0
                              ? <SubrubroCell subrubro={s} />
                              : <span className="ui-muted">{s.descripcion}</span>}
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
                            {hasSubInstructions
                              ? <span className="ui-muted">{s.descripcion}</span>
                              : <SubrubroCell subrubro={s} />}
                          </th>
                          <td className="ui-muted">Presentación directa en el subrubro</td>
                          <td>Directo</td>
                          <td>Hasta {String(s.puntaje_maximo)} pts</td>
                          <td>Máx. {String(s.puntaje_maximo)} pts</td>
                          <td>—</td>
                        </tr>,
                      ]
                    if (!hasSubInstructions) return itemsRows
                    return [
                      <tr key={`sub-inst-${s.id}`}>
                        <td colSpan={6}>
                          <div className="ui-stack">
                            <SubrubroCell subrubro={s} />
                            <InstructionDetails title="Instrucciones del subrubro" instructions={subInstructions} />
                          </div>
                        </td>
                      </tr>,
                      ...itemsRows,
                    ]
                  },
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
