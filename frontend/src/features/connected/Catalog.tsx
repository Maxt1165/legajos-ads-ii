import { useCallback, useState } from 'react'
import type { Api } from '../../api/client'
import { Badge, EmptyState, Panel, Select } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { DataDetails, RemoteStatus, ResourcePanel } from './RemotePanel'
import { rowLabel } from './schema'

export function Catalog({ api, admin = false }: { api: Api; admin?: boolean }) {
  const load = useCallback(() => api.all('tablas'), [api])
  const tables = useApiRemote(api, load)
  const [selected, select] = useState('')
  return <div className="ui-stack"><Panel className="ui-stack"><h2>Catálogo de calificación</h2><RemoteStatus {...tables} />
    {tables.data && <Select label="Tabla de calificación" value={selected} onChange={e => select(e.target.value)}><option value="">Selecciona una tabla</option>{tables.data.map(t => <option key={t.id} value={t.id}>{rowLabel(t)}</option>)}</Select>}
    {tables.data?.length === 0 && <EmptyState title="No hay tablas registradas">Registra una tabla para definir sus criterios.</EmptyState>}
  </Panel>{selected && <CatalogTree key={selected} api={api} id={Number(selected)} />}
    {admin && <details><summary>Administrar versiones y criterios</summary><div className="ui-stack"><p>Las tablas utilizadas por convocatorias están protegidas. Registra una versión nueva para cambiar sus criterios.</p>{(['tablas','rubros','subrubros','items'] as const).map(resource => <ResourcePanel key={resource} resource={resource} api={api} writable onChanged={tables.reload} />)}</div></details>}
  </div>
}
function CatalogTree({ api, id }: { api: Api; id: number }) {
  const load = useCallback(() => api.catalogo(id), [api, id])
  const remote = useApiRemote(api, load)
  return <div className="ui-stack"><RemoteStatus {...remote} />{remote.data && <>
    <Panel><h2>{String(remote.data.tabla.resolucion)}</h2><p>Puntaje mínimo: {String(remote.data.tabla.puntaje_minimo)}</p></Panel>
    {remote.data.rubros.map(r => <Panel key={r.id} className="ui-stack"><h2>{r.numero}. {r.denominacion}</h2><Badge>Máximo: {String(r.puntaje_maximo)}</Badge>
      <p>{r.modo_acumulacion ? 'Acumulativo' : 'No acumulativo'}</p>{r.instrucciones && <DataDetails value={r.instrucciones} />}
      {r.subrubros.map(s => <section key={s.id} className="remote-record ui-stack"><h3>{s.descripcion}</h3><p>Máximo: {String(s.puntaje_maximo)} · {s.modo_acumulacion ? 'Acumulativo' : 'No acumulativo'}</p>
        {s.instrucciones && <DataDetails value={s.instrucciones} />}{s.items.map(i => <div className="dashboard-row" key={i.id}><span>{i.descripcion}</span><span>{i.puntaje_por_unidad} por {i.unidad === '1' ? 'año' : i.unidad === '2' ? 'idioma' : 'unidad'}{i.limite_aplicable != null && ` · Límite: ${i.limite_aplicable}`}{i.bonificacion_por_unidad != null && ` · Bonificación: ${i.bonificacion_por_unidad}`}</span></div>)}
        {!s.items.length && <p className="ui-muted">El mérito se presenta directamente en este subrubro.</p>}
      </section>)}
    </Panel>)}
  </>}</div>
}
