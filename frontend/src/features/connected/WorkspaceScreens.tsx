import { useCallback, useState } from 'react'
import type { Api } from '../../api/client'
import type { Resource } from '../../api/resources'
import { useSession } from '../../auth/context'
import { ActionLink, Button, EmptyState, Input, Notice, Panel } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { href } from '../../app/navigation'
import type { RouteId } from '../../app/navigation'
import { Action, DataDetails, RemoteStatus, ResourcePanel } from './RemotePanel'
import { Catalog } from './Catalog'
import { Evaluation } from './Evaluation'

const adminResources: Resource[] = ['docentes','facultades','departamentos','tipos-documento','tablas','rubros','subrubros','items','convocatorias','comisiones','miembros-comision','asignaciones-comision']
const ownerResources: Resource[] = ['meritos','documentos','postulaciones','presentaciones','subsanaciones']
const reviewerResources: Resource[] = ['evaluaciones','pruebas','validaciones','observaciones']
export function ConnectedScreen({ api, route }: { api: Api; route: RouteId }) {
  const { role } = useSession()
  const admin = role === 'Administrador'
  const teacher = role === 'Docente'
  const panels = (resources: Resource[]) => <div className="ui-stack">{resources.map(r => <ResourcePanel key={r} api={api} resource={r} writable={admin ? adminResources.includes(r) : teacher ? ownerResources.includes(r) : reviewerResources.includes(r)} review={!teacher} />)}</div>
  if (route === 'docentes') return panels(['docentes','facultades','departamentos','tipos-documento'])
  if (route === 'tabla') return <Catalog api={api} admin={admin} />
  if (route === 'procesos') return panels(['convocatorias','comisiones','miembros-comision','asignaciones-comision'])
  if (route === 'registro') return <div className="ui-stack"><OpenRecord api={api} /><Panel className="ui-inline"><ActionLink href={href('presentacion')}>Presentar a convocatoria</ActionLink><ActionLink href={href('estado')}>Seguimiento</ActionLink></Panel>{panels(['meritos','documentos'])}</div>
  if (route === 'presentacion') return <div className="ui-stack"><Notice>Primero registra una postulación; luego incorpora los méritos y la versión documental que se evaluará.</Notice>{panels(['postulaciones','presentaciones'])}<Catalog api={api} /></div>
  if (route === 'estado') return panels(['postulaciones','presentaciones','validaciones','observaciones','subsanaciones'])
  if (route === 'subsanacion') return panels(['observaciones','documentos','subsanaciones'])
  if (route === 'resultados') return <Results api={api} />
  if (route === 'consulta') return <div className="ui-stack"><Panel className="ui-stack"><p>Consulta los expedientes asignados, inicia su evaluación y revisa las evidencias antes de calificar.</p><div className="ui-inline"><ActionLink href={href('documentos')}>Revisión documental</ActionLink><ActionLink href={href('calificacion')}>Calificar</ActionLink></div></Panel>{panels(['asignaciones-comision','postulaciones','legajos','docentes','evaluaciones'])}</div>
  if (route === 'documentos') return panels(['presentaciones','meritos','documentos','validaciones','observaciones','subsanaciones'])
  if (route === 'calificacion' || route === 'recomendaciones') return <div className="ui-stack">{panels(['pruebas'])}<Evaluation api={api} />{panels(['evaluaciones-merito','detalles-prueba','ajustes'])}</div>
  if (route === 'informes') return panels(['informes'])
  if (route === 'actividad') return <Activity api={api} />
  return <EmptyState title="Selecciona una tarea">Usa el menú para continuar.</EmptyState>
}
function OpenRecord({ api }: { api: Api }) {
  const { actor } = useSession()
  const load = useCallback(() => actor.teacherId ? api.all('legajos', { id_docente: Number(actor.teacherId) }) : Promise.resolve([]), [api, actor.teacherId])
  const remote = useApiRemote(api, load)
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  if (!actor.teacherId) return <Notice tone="warning">Tu cuenta no está vinculada a un docente. Solicita la vinculación al administrador para registrar el legajo.</Notice>
  return <Panel className="ui-stack"><h2>Mi legajo</h2><RemoteStatus {...remote} />
    {remote.data?.length === 0 && <><p>Abre tu legajo para registrar méritos y documentos.</p><Input label="Fecha de apertura" type="date" required value={date} onChange={e => setDate(e.target.value)} /><Action label="Abrir mi legajo" run={() => { if (!date) return Promise.reject(new Error('Indica la fecha de apertura.')); return api.abrirLegajo(Number(actor.teacherId), date) }} done={api.invalidate} /></>}
    {remote.data?.map(l => <p key={l.id}>Legajo #{l.id} · Apertura: {String(l.fecha_apertura)}</p>)}
  </Panel>
}
function Results({ api }: { api: Api }) {
  const { actor } = useSession()
  const load = useCallback(() => actor.teacherId ? api.resultados(Number(actor.teacherId)) : Promise.resolve(null), [api, actor.teacherId])
  const remote = useApiRemote(api, load)
  if (!actor.teacherId) return <Notice>Tu cuenta requiere un vínculo docente para consultar resultados.</Notice>
  return <Panel className="ui-stack"><h2>Resultados publicados</h2><RemoteStatus {...remote} />{remote.data !== undefined && <DataDetails value={remote.data} />}<Button variant="secondary" onClick={remote.reload} disabled={remote.loading}>Actualizar resultados</Button></Panel>
}
function Activity({ api }: { api: Api }) {
  const remote = useApiRemote(api, api.actividad)
  return <Panel className="ui-stack"><h2>Últimas 200 operaciones</h2><RemoteStatus {...remote} />{remote.data?.length === 0 && <EmptyState title="No hay actividad visible">Las operaciones registradas aparecerán aquí.</EmptyState>}{remote.data?.map(row => <article className="remote-record" key={row.id}><DataDetails value={row} /></article>)}<Button variant="secondary" disabled={remote.loading} onClick={remote.reload}>Actualizar actividad</Button></Panel>
}
