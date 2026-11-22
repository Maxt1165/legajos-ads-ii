import { useCallback, useMemo, useRef, useState } from 'react'
import type { Api } from '../../api/client'
import type { Resource, Row } from '../../api/resources'
import { useSession } from '../../auth/context'
import { ActionLink, Badge, Button, EmptyState, FormFeedback, Input, Notice, Panel, TableContainer, Textarea } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { shortDate } from '../../lib/format'
import { href } from '../../app/navigation'
import type { RouteId } from '../../app/navigation'
import { Action, DataDetails, Editor, Modal, RemoteStatus, ResourcePanel } from './RemotePanel'
import { Catalog } from './Catalog'
import { Evaluation } from './Evaluation'
import { PublishedReportsView, type JsonObject } from './ResultReportView'
import { definitions } from './schema'

const adminResources: Resource[] = ['docentes','facultades','departamentos','tipos-documento','tablas','rubros','subrubros','items','convocatorias','comisiones','miembros-comision','asignaciones-comision']
const ownerResources: Resource[] = ['meritos','documentos','postulaciones','presentaciones','subsanaciones']
const reviewerResources: Resource[] = ['evaluaciones','pruebas','validaciones','observaciones']

function ResourceTabs({ api, resources, label, admin, teacher, extraTab }: { api: Api; resources: Resource[]; label: string; admin: boolean; teacher: boolean; extraTab?: { id: string; label: string; content: React.ReactNode } }) {
  const [active, setActive] = useState<string>(resources[0])
  const currentResource = resources.find(r => r === active)
  return <div className="ui-stack">
    <nav className="task-tabs" aria-label={label}>
      {resources.map(r => (
        <button key={r} type="button" aria-current={active === r ? 'page' : undefined} onClick={() => setActive(r)}>
          {definitions[r].title}
        </button>
      ))}
      {extraTab && (
        <button type="button" aria-current={active === extraTab.id ? 'page' : undefined} onClick={() => setActive(extraTab.id)}>
          {extraTab.label}
        </button>
      )}
    </nav>
    {currentResource ? (
      <ResourcePanel
        key={currentResource}
        api={api}
        resource={currentResource}
        writable={admin ? adminResources.includes(currentResource) : teacher ? ownerResources.includes(currentResource) : reviewerResources.includes(currentResource)}
        review={!teacher}
      />
    ) : extraTab?.content}
  </div>
}

export function ConnectedScreen({ api, route }: { api: Api; route: RouteId }) {
  const { role } = useSession()
  const admin = role === 'Administrador'
  const teacher = role === 'Docente'
  if (route === 'docentes') return <TeachersAndOrganization api={api} writable={admin} />
  if (route === 'tabla') return <Catalog api={api} admin={admin} />
  if (route === 'procesos') return <ProcessesTabs api={api} writable={admin} review={!teacher} />
  if (route === 'registro') return <div className="ui-stack"><OpenRecord api={api} /><Panel className="ui-inline"><ActionLink href={href('presentacion')}>Presentar a convocatoria</ActionLink><ActionLink href={href('estado')}>Seguimiento</ActionLink></Panel><ResourceTabs key="registro" api={api} resources={['meritos','documentos']} label="Secciones de mi legajo" admin={admin} teacher={teacher} /></div>
  if (route === 'presentacion') return <ResourceTabs key="presentacion" api={api} resources={['postulaciones','presentaciones']} label="Presentación a convocatoria" admin={admin} teacher={teacher} extraTab={{ id: 'catalogo', label: 'Catálogo de calificación', content: <Catalog api={api} /> }} />
  if (route === 'estado') return <ResourceTabs key="estado" api={api} resources={['postulaciones','presentaciones','validaciones','observaciones','subsanaciones']} label="Seguimiento del legajo" admin={admin} teacher={teacher} />
  if (route === 'subsanacion') return <ResourceTabs key="subsanacion" api={api} resources={['observaciones','documentos','subsanaciones']} label="Gestión de subsanaciones" admin={admin} teacher={teacher} />
  if (route === 'resultados') return <Results api={api} />
  if (route === 'consulta') return <div className="ui-stack"><Panel className="ui-inline"><ActionLink href={href('documentos')}>Revisión documental</ActionLink><ActionLink href={href('calificacion')}>Calificar</ActionLink></Panel><ResourceTabs key="consulta" api={api} resources={['evaluaciones','asignaciones-comision','postulaciones','legajos','docentes']} label="Consulta de expedientes" admin={admin} teacher={teacher} /></div>
  if (route === 'documentos') return <ResourceTabs key="documentos" api={api} resources={['validaciones','observaciones','subsanaciones','presentaciones','meritos','documentos']} label="Revisión documental" admin={admin} teacher={teacher} />
  if (route === 'calificacion' || route === 'recomendaciones') return <GradingTabs api={api} admin={admin} teacher={teacher} />
  if (route === 'informes') return <ResourcePanel api={api} resource="informes" writable={false} review={!teacher} />
  if (route === 'actividad') return <Activity api={api} />
  return <EmptyState title="Selecciona una tarea">Usa el menú para continuar.</EmptyState>
}

type GradingTab = 'calificar' | 'pruebas' | 'evaluaciones-merito' | 'detalles-prueba' | 'ajustes'
const gradingTabs: readonly { id: GradingTab; label: string }[] = [
  { id: 'calificar', label: 'Calificar expediente' },
  { id: 'pruebas', label: 'Pruebas de evaluación' },
  { id: 'evaluaciones-merito', label: 'Puntajes de méritos' },
  { id: 'detalles-prueba', label: 'Detalle de pruebas' },
  { id: 'ajustes', label: 'Historial de ajustes' },
]

function GradingTabs({ api, admin, teacher }: { api: Api; admin: boolean; teacher: boolean }) {
  const [tab, setTab] = useState<GradingTab>('calificar')
  return <div className="ui-stack">
    <nav className="task-tabs" aria-label="Calificación y pruebas">
      {gradingTabs.map(item => (
        <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} onClick={() => setTab(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
    {tab === 'calificar' ? <Evaluation api={api} /> : (
      <ResourcePanel
        key={tab}
        api={api}
        resource={tab}
        writable={admin ? adminResources.includes(tab) : teacher ? ownerResources.includes(tab) : reviewerResources.includes(tab)}
        review={!teacher}
      />
    )}
  </div>
}

function formatShortTeacherName(nombres: unknown, apellidos: unknown): string {
  const nParts = String(nombres ?? '').trim().split(/\s+/).filter(Boolean)
  const aParts = String(apellidos ?? '').trim().split(/\s+/).filter(Boolean)
  const first = nParts[0] ?? ''
  const secondInit = nParts[1]?.[0] ? ` ${nParts[1][0].toUpperCase()}.` : ''
  const paternal = aParts[0] ?? ''
  const maternalInit = aParts[1]?.[0] ? ` ${aParts[1][0].toUpperCase()}.` : ''
  return `${first}${secondInit} ${paternal}${maternalInit}`.trim() || 'Docente'
}

function formatFacultyShortName(name: unknown): string {
  return String(name ?? '').replace(/^Facultad\s+(de\s+)?/i, '').trim() || 'Sin facultad'
}

function formatShortDateTime(value: unknown): string {
  if (!value) return 'Sin fecha'
  const parsed = new Date(String(value))
  if (Number.isNaN(parsed.getTime())) return String(value)
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Lima',
  }).format(parsed)
}

type OrgTab = 'docentes' | 'tipos-documento' | 'departamentos' | 'facultades'
const orgTabs: readonly { id: OrgTab; label: string }[] = [
  { id: 'docentes', label: 'Docentes' },
  { id: 'tipos-documento', label: 'Tipo de Documento' },
  { id: 'departamentos', label: 'Departamentos' },
  { id: 'facultades', label: 'Facultades' },
]

function TeachersAndOrganization({ api, writable }: { api: Api; writable: boolean }) {
  const [tab, setTab] = useState<OrgTab>('docentes')
  return <div className="ui-stack">
    <nav className="task-tabs" aria-label="Gestión de docentes y organización">
      {orgTabs.map(item => (
        <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} onClick={() => setTab(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
    {tab === 'docentes' && <TeachersTab api={api} writable={writable} />}
    {tab === 'tipos-documento' && <DocumentTypesTab api={api} writable={writable} />}
    {tab === 'departamentos' && <DepartmentsTab api={api} writable={writable} />}
    {tab === 'facultades' && <FacultiesTab api={api} writable={writable} />}
  </div>
}

function TeachersTab({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(async () => {
    const [docentes, departamentos, facultades] = await Promise.all([
      api.all('docentes'),
      api.all('departamentos'),
      api.all('facultades'),
    ])
    return { docentes, departamentos, facultades }
  }, [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [viewing, setViewing] = useState<Row | null>(null)
  const [editing, setEditing] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const deptById = useMemo(
    () => new Map((remote.data?.departamentos ?? []).map(d => [Number(d.id), d])),
    [remote.data?.departamentos],
  )
  const facById = useMemo(
    () => new Map((remote.data?.facultades ?? []).map(f => [Number(f.id), f])),
    [remote.data?.facultades],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const rows = remote.data?.docentes ?? []
    if (!q) return rows
    return rows.filter(r => {
      const dept = deptById.get(Number(r.id_departamento))
      const text = `${r.nombres ?? ''} ${r.apellidos ?? ''} ${r.dni ?? ''} ${r.modalidad ?? ''} ${dept?.abreviatura ?? ''} ${dept?.nombre ?? ''}`.toLocaleLowerCase()
      return text.includes(q)
    })
  }, [remote.data?.docentes, deptById, query])

  function saved() {
    setEditing(null)
    setMessage('Datos del docente guardados.')
    api.invalidate()
  }

  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2>Docentes</h2>
      <div className="ui-inline">
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar docentes" title="Recargar docentes" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
        {writable && <Button onClick={() => { setMessage(''); setEditing('new') }}>+ Añadir</Button>}
      </div>
    </div>
    <RemoteStatus {...remote} />
    <FormFeedback message={message} />
    {remote.data && <>
      <Input label="Buscar docente por nombre, DNI, departamento o modalidad" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {!filtered.length && <EmptyState title="No hay docentes para mostrar">Cambia la búsqueda o registra un docente.</EmptyState>}
      {filtered.length > 0 && (
        <div className="teacher-cards-grid">
          {filtered.map(row => {
            const dept = deptById.get(Number(row.id_departamento))
            const deptAbbrev = String(dept?.abreviatura ?? dept?.codigo_departamento ?? dept?.sigla ?? dept?.nombre ?? 'Sin depto.')
            const shortName = formatShortTeacherName(row.nombres, row.apellidos)
            return (
              <article key={row.id} className="teacher-short-card">
                <div className="ui-stack">
                  <strong>{shortName}</strong>
                  <div className="ui-inline">
                    <Badge tone="info">{deptAbbrev}</Badge>
                    <Badge tone="neutral">{String(row.modalidad ?? 'Sin modalidad')}</Badge>
                  </div>
                </div>
                <div className="teacher-short-card__actions">
                  <Button
                    variant="secondary"
                    className="icon-button"
                    aria-label={`Ver más datos de ${shortName}`}
                    title="Ver más datos"
                    onClick={() => setViewing(row)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </Button>
                  {writable && (
                    <Button
                      variant="secondary"
                      className="icon-button"
                      aria-label={`Editar datos de ${shortName}`}
                      title="Editar docente"
                      onClick={() => { setMessage(''); setEditing(row) }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                      </svg>
                    </Button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
      {viewing && (
        <Modal title={`Datos del docente · ${formatShortTeacherName(viewing.nombres, viewing.apellidos)}`} busy={false} close={() => setViewing(null)}>
          <dl className="remote-details">
            {definitions.docentes.fields.map(f => {
              const dept = deptById.get(Number(viewing.id_departamento))
              const fac = dept ? facById.get(Number(dept.id_facultad)) : undefined
              const displayValue = f.key === 'id_departamento'
                ? dept ? `${dept.nombre}${dept.abreviatura ? ` (${dept.abreviatura})` : ''}${fac ? ` · ${fac.nombre}` : ''}` : `#${viewing.id_departamento}`
                : viewing[f.key] ?? null
              return (
                <div key={f.key}>
                  <dt>{f.label}</dt>
                  <dd><DataDetails value={displayValue} /></dd>
                </div>
              )
            })}
          </dl>
        </Modal>
      )}
      {editing && (
        <Editor
          api={api}
          resource="docentes"
          row={editing === 'new' ? undefined : editing}
          choices={{ departamentos: remote.data.departamentos }}
          close={() => setEditing(null)}
          saved={saved}
        />
      )}
    </>}
  </Panel>
}

function FacultiesTab({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(() => api.all('facultades'), [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const list = remote.data ?? []
    return q ? list.filter(r => `${r.codigo_facultad ?? ''} ${r.nombre ?? ''}`.toLocaleLowerCase().includes(q)) : list
  }, [remote.data, query])

  function saved() {
    setEditing(null)
    setMessage('Cambios en facultades guardados.')
    api.invalidate()
  }

  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2>Facultades</h2>
      <div className="ui-inline">
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar facultades" title="Recargar facultades" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
        {writable && <Button onClick={() => { setMessage(''); setEditing('new') }}>+ Añadir</Button>}
      </div>
    </div>
    <RemoteStatus {...remote} />
    <FormFeedback message={message} />
    {remote.data && <>
      <Input label="Buscar facultad por código o nombre" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {rows.length > 0 ? (
        <TableContainer label="Tabla de facultades">
          <table className="data-table data-table--left">
            <caption className="sr-only">Listado de facultades con código y nombre</caption>
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Nombre</th>
                {writable && <th scope="col" className="table-col-actions">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id}>
                  <th scope="row"><Badge tone="info">{String(row.codigo_facultad ?? '')}</Badge></th>
                  <td>{String(row.nombre ?? '')}</td>
                  {writable && (
                    <td className="table-col-actions">
                      <Button variant="secondary" onClick={() => { setMessage(''); setEditing(row) }}>Editar</Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <EmptyState title="No hay facultades para mostrar">Registra una facultad o ajusta la búsqueda.</EmptyState>
      )}
      {editing && (
        <Editor
          api={api}
          resource="facultades"
          row={editing === 'new' ? undefined : editing}
          choices={{}}
          allowDelete
          close={() => setEditing(null)}
          saved={saved}
        />
      )}
    </>}
  </Panel>
}

function DepartmentsTab({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(async () => {
    const [departamentos, facultades] = await Promise.all([api.all('departamentos'), api.all('facultades')])
    return { departamentos, facultades }
  }, [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const facById = useMemo(
    () => new Map((remote.data?.facultades ?? []).map(f => [Number(f.id), f])),
    [remote.data?.facultades],
  )

  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const list = remote.data?.departamentos ?? []
    if (!q) return list
    return list.filter(r => {
      const fac = facById.get(Number(r.id_facultad))
      return `${r.nombre ?? ''} ${fac?.nombre ?? ''} ${fac?.codigo_facultad ?? ''}`.toLocaleLowerCase().includes(q)
    })
  }, [remote.data?.departamentos, facById, query])

  function saved() {
    setEditing(null)
    setMessage('Cambios en departamentos guardados.')
    api.invalidate()
  }

  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2>Departamentos académicos</h2>
      <div className="ui-inline">
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar departamentos" title="Recargar departamentos" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
        {writable && <Button onClick={() => { setMessage(''); setEditing('new') }}>+ Añadir</Button>}
      </div>
    </div>
    <RemoteStatus {...remote} />
    <FormFeedback message={message} />
    {remote.data && <>
      <Input label="Buscar departamento por facultad o nombre" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {rows.length > 0 ? (
        <TableContainer label="Tabla de departamentos académicos">
          <table className="data-table data-table--left">
            <caption className="sr-only">Listado de departamentos con su facultad y nombre</caption>
            <thead>
              <tr>
                <th scope="col">Facultad</th>
                <th scope="col">Nombre del departamento</th>
                {writable && <th scope="col" className="table-col-actions">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => {
                const fac = facById.get(Number(row.id_facultad))
                return (
                  <tr key={row.id}>
                    <th scope="row">{fac ? formatFacultyShortName(fac.nombre) : `#${row.id_facultad}`}</th>
                    <td>{String(row.nombre ?? '')}</td>
                    {writable && (
                      <td className="table-col-actions">
                        <Button variant="secondary" onClick={() => { setMessage(''); setEditing(row) }}>Editar</Button>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <EmptyState title="No hay departamentos para mostrar">Registra un departamento o cambia la búsqueda.</EmptyState>
      )}
      {editing && (
        <Editor
          api={api}
          resource="departamentos"
          row={editing === 'new' ? undefined : editing}
          choices={{ facultades: remote.data.facultades }}
          allowDelete
          close={() => setEditing(null)}
          saved={saved}
        />
      )}
    </>}
  </Panel>
}

function DocumentTypesTab({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(() => api.all('tipos-documento'), [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const list = remote.data ?? []
    return q ? list.filter(r => String(r.nombre ?? '').toLocaleLowerCase().includes(q)) : list
  }, [remote.data, query])

  function saved() {
    setEditing(null)
    setMessage('Cambios en tipos de documento guardados.')
    api.invalidate()
  }

  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2>Tipos de documento</h2>
      <div className="ui-inline">
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar tipos de documento" title="Recargar tipos de documento" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
        {writable && <Button onClick={() => { setMessage(''); setEditing('new') }}>+ Añadir</Button>}
      </div>
    </div>
    <RemoteStatus {...remote} />
    <FormFeedback message={message} />
    {remote.data && <>
      <Input label="Buscar tipo de documento" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {rows.length > 0 ? (
        <TableContainer label="Tabla de tipos de documento">
          <table className="data-table data-table--left">
            <caption className="sr-only">Listado de tipos de documento</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Nombre</th>
                {writable && <th scope="col" className="table-col-actions">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id}>
                  <th scope="row">#{row.id}</th>
                  <td>{String(row.nombre ?? '')}</td>
                  {writable && (
                    <td className="table-col-actions">
                      <Button variant="secondary" onClick={() => { setMessage(''); setEditing(row) }}>Editar</Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <EmptyState title="No hay tipos de documento">Registra un tipo de documento para habilitar su selección.</EmptyState>
      )}
      {editing && (
        <Editor
          api={api}
          resource="tipos-documento"
          row={editing === 'new' ? undefined : editing}
          choices={{}}
          allowDelete
          close={() => setEditing(null)}
          saved={saved}
        />
      )}
    </>}
  </Panel>
}

type ProcessTab = 'convocatorias' | 'comisiones' | 'miembros-comision' | 'asignaciones-comision'
const processTabs: readonly { id: ProcessTab; label: string }[] = [
  { id: 'convocatorias', label: 'Convocatorias' },
  { id: 'comisiones', label: 'Comisiones' },
  { id: 'miembros-comision', label: 'Miembros de Comisión' },
  { id: 'asignaciones-comision', label: 'Asignaciones' },
]

function ProcessesTabs({ api, writable, review }: { api: Api; writable: boolean; review: boolean }) {
  const [tab, setTab] = useState<ProcessTab>('convocatorias')
  return <div className="ui-stack">
    <nav className="task-tabs" aria-label="Gestión de convocatorias y comisiones">
      {processTabs.map(item => (
        <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} onClick={() => setTab(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
    {tab === 'miembros-comision' ? (
      <CommissionMembersPanel api={api} writable={writable} />
    ) : (
      <ResourcePanel key={tab} api={api} resource={tab} writable={writable} review={review} />
    )}
  </div>
}

function CommissionMembersPanel({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(async () => {
    const [comisiones, miembros, departamentos, convocatorias, usuarios] = await Promise.all([
      api.all('comisiones'),
      api.all('miembros-comision'),
      api.all('departamentos').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.usuarios().catch(() => []),
    ])
    return {
      comisiones,
      miembros,
      choices: {
        comisiones,
        departamentos,
        convocatorias,
        usuarios: usuarios.map(u => ({ ...u } as Row)),
      },
    }
  }, [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [editor, setEditor] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const userById = useMemo(
    () => new Map((remote.data?.choices.usuarios ?? []).map(u => [Number(u.id), u])),
    [remote.data?.choices.usuarios],
  )
  const deptById = useMemo(
    () => new Map((remote.data?.choices.departamentos ?? []).map(d => [Number(d.id), d])),
    [remote.data?.choices.departamentos],
  )
  const convById = useMemo(
    () => new Map((remote.data?.choices.convocatorias ?? []).map(c => [Number(c.id), c])),
    [remote.data?.choices.convocatorias],
  )

  const commissionLabel = (c: Row) => {
    const dept = deptById.get(Number(c.id_departamento))
    const deptName = dept ? String(dept.abreviatura || dept.nombre || '') : ''
    const conv = convById.get(Number(c.id_convocatoria))
    const base = deptName ? `Comisión de ${deptName}` : `Comisión #${c.id}`
    const dateText = c.fecha_instalacion ? shortDate(String(c.fecha_instalacion)) : ''
    const convText = conv?.num_resolucion ? ` · ${String(conv.num_resolucion)}` : ''
    return `${base}${dateText ? ` (${dateText})` : ''}${convText}`
  }

  const q = query.trim().toLocaleLowerCase()
  const groups = useMemo(() => {
    if (!remote.data) return []
    return remote.data.comisiones
      .map(comision => {
        const label = commissionLabel(comision)
        const members = remote.data!.miembros.filter(m => Number(m.id_comision) === Number(comision.id))
        const filteredMembers = !q || label.toLocaleLowerCase().includes(q)
          ? members
          : members.filter(m => {
              const u = userById.get(Number(m.id_usuario))
              const userText = `${String(u?.nombre ?? '')} ${String(u?.nombre_usuario ?? '')} ${String(m.cargo ?? '')}`.toLocaleLowerCase()
              return userText.includes(q)
            })
        return { comision, label, members: filteredMembers, matchesTitle: label.toLocaleLowerCase().includes(q) }
      })
      .filter(g => !q || g.matchesTitle || g.members.length > 0)
  }, [remote.data, q, deptById, convById, userById])

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>Miembros de comisión</h2>
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar miembros de comisión" title="Recargar miembros de comisión" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <RemoteStatus {...remote} />
      <FormFeedback message={message} />
      {remote.data && (
        <>
          {writable && (
            <div className="ui-inline">
              <Button onClick={() => { setMessage(''); setEditor('new') }}>+ Añadir miembro</Button>
            </div>
          )}
          <Input label="Buscar por comisión, usuario o cargo" type="search" value={query} onChange={e => setQuery(e.target.value)} />
          {!groups.length && <EmptyState title="No hay comisiones para mostrar">Registra una comisión o ajusta la búsqueda.</EmptyState>}
          {groups.map(({ comision, label, members }) => {
            const key = String(comision.id)
            const isOpen = !collapsed[key]
            return (
            <details
              key={comision.id}
              open={isOpen}
              onToggle={e => {
                const nextOpen = (e.currentTarget as HTMLDetailsElement).open
                setCollapsed(prev => ({ ...prev, [key]: !nextOpen }))
              }}
              className="remote-record ui-stack"
            >
              <summary className="panel-header-row">
                <span className="ui-inline">
                  <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                  <strong>{label}</strong>
                </span>
                <Badge tone={members.length ? 'info' : 'neutral'}>
                  {members.length} {members.length === 1 ? 'miembro' : 'miembros'}
                </Badge>
              </summary>
              {members.length ? (
                <TableContainer label={`Miembros de ${label}`}>
                  <table className="data-table data-table--left">
                    <thead>
                      <tr>
                        <th scope="col">Usuario</th>
                        <th scope="col">Cargo</th>
                        <th scope="col">Incorporación</th>
                        <th scope="col">Término</th>
                        {writable && <th scope="col" className="table-col-actions">Acciones</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {members.map(m => {
                        const user = userById.get(Number(m.id_usuario))
                        const userName = user ? String(user.nombre || user.nombre_usuario) : `Usuario #${m.id_usuario}`
                        return (
                          <tr key={m.id}>
                            <td>{userName}</td>
                            <td>{String(m.cargo ?? '—')}</td>
                            <td>{m.fecha_incorporacion ? shortDate(String(m.fecha_incorporacion)) : '—'}</td>
                            <td>{m.fecha_termino ? shortDate(String(m.fecha_termino)) : <Badge tone="success">Vigente</Badge>}</td>
                            {writable && (
                              <td className="table-col-actions">
                                <Button
                                  variant="ghost"
                                  className="icon-button"
                                  aria-label={`Editar a ${userName}`}
                                  title="Editar miembro"
                                  onClick={() => { setMessage(''); setEditor(m) }}
                                >
                                  <span aria-hidden="true">✎</span>
                                </Button>
                              </td>
                            )}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </TableContainer>
              ) : (
                <p className="ui-muted">Sin miembros asignados en esta comisión.</p>
              )}
            </details>
            )
          })}
        </>
      )}
      {editor && remote.data && (
        <Editor
          api={api}
          resource="miembros-comision"
          row={editor === 'new' ? undefined : editor}
          choices={remote.data.choices}
          close={() => setEditor(null)}
          saved={() => {
            setEditor(null)
            setMessage('Cambios guardados.')
            api.invalidate()
            remote.reload()
          }}
        />
      )}
    </Panel>
  )
}

function OpenRecord({ api }: { api: Api }) {
  const { actor } = useSession()
  const load = useCallback(() => actor.teacherId ? api.all('legajos', { id_docente: Number(actor.teacherId) }) : Promise.resolve([]), [api, actor.teacherId])
  const remote = useApiRemote(api, load)
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  if (!actor.teacherId) return <Notice tone="warning">Tu cuenta no está vinculada a un docente. Solicita la vinculación al administrador para registrar el legajo.</Notice>
  return <Panel className="ui-stack"><h2>Mi legajo</h2><RemoteStatus {...remote} />
    {remote.data?.length === 0 && <><p>Abre tu legajo para registrar méritos y documentos.</p><Input label="Fecha de apertura" type="date" required value={date} onChange={e => setDate(e.target.value)} /><Action label="Abrir mi legajo" run={() => { if (!date) return Promise.reject(new Error('Indica la fecha de apertura.')); return api.abrirLegajo(Number(actor.teacherId), date) }} done={api.invalidate} /></>}
    {remote.data?.map(l => (
      <div key={l.id} className="dashboard-row">
        <div>
          <strong>Legajo docente</strong>
          <p className="ui-muted">Apertura: {l.fecha_apertura ? shortDate(String(l.fecha_apertura)) : 'Sin fecha'}</p>
        </div>
        <Badge tone="success">Abierto</Badge>
      </div>
    ))}
  </Panel>
}

function ReportModal({ api, report, close, saved }: { api: Api; report: JsonObject; close: () => void; saved: () => void }) {
  const [argumento, setArgumento] = useState('')
  const [evidencias, setEvidencias] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const numero = report.numero ?? report.id ?? ''
  const version = report.version ?? 1
  const informeLabel = `Informe N° ${String(numero)} · Versión ${String(version)}`

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!argumento.trim()) {
      setError('Ingresa las observaciones del reclamo.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await api.create('reclamos', {
        id_informe_evaluacion: Number(report.id),
        argumento: argumento.trim(),
        evidencias: evidencias.trim() ? { referencia: evidencias.trim() } : null,
      })
      saved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el reclamo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Reportar informe" busy={busy} close={close}>
      <form className="ui-stack" onSubmit={submit}>
        <Input label="Informe al que aplica" value={informeLabel} readOnly disabled />
        <Textarea
          label="Observaciones"
          required
          placeholder="Describe los motivos u observaciones del reclamo sobre el informe..."
          value={argumento}
          onChange={e => setArgumento(e.target.value)}
        />
        <div className="ui-field">
          <span className="ui-field__label">Adjuntar pruebas</span>
          <div className="ui-inline">
            <input
              ref={fileRef}
              type="file"
              className="sr-only"
              aria-label="Adjuntar pruebas"
              onChange={e => setEvidencias(e.target.files?.[0]?.name ?? '')}
            />
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              + Adjuntar Prueba
            </Button>
            {evidencias && <span className="ui-muted">{evidencias}</span>}
          </div>
        </div>
        <FormFeedback error={error} />
        <div className="ui-inline ui-inline--end">
          <Button variant="secondary" onClick={close} disabled={busy}>Cancelar</Button>
          <Button type="submit" variant="danger" disabled={busy}>
            {busy ? 'Enviando...' : 'Enviar reclamo'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function Results({ api }: { api: Api }) {
  const { actor } = useSession()
  const [reporting, setReporting] = useState<JsonObject | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const load = useCallback(async () => {
    if (!actor.teacherId) return null
    const [informes, reclamos] = await Promise.all([
      api.resultados(Number(actor.teacherId)),
      api.list('reclamos').catch(() => [] as Row[]),
    ])
    return { informes, reclamos }
  }, [api, actor.teacherId])
  const remote = useApiRemote(api, load)
  if (!actor.teacherId) return <Notice>Tu cuenta requiere un vínculo docente para consultar resultados.</Notice>
  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2>Resultados publicados</h2>
      <Button variant="ghost" className="icon-button" onClick={remote.reload} disabled={remote.loading} aria-label="Actualizar resultados" title="Actualizar resultados">
        <span aria-hidden="true">↻</span>
      </Button>
    </div>
    {feedback && <Notice tone="success">{feedback}</Notice>}
    <RemoteStatus {...remote} />
    {remote.data && (
      <PublishedReportsView
        data={remote.data.informes}
        reclamos={remote.data.reclamos}
        onReport={report => { setFeedback(null); setReporting(report) }}
      />
    )}
    {reporting && (
      <ReportModal
        api={api}
        report={reporting}
        close={() => setReporting(null)}
        saved={() => {
          setReporting(null)
          setFeedback('Reclamo enviado correctamente.')
          api.invalidate()
          remote.reload()
        }}
      />
    )}
  </Panel>
}

function Activity({ api }: { api: Api }) {
  const { actor, role } = useSession()
  const load = useCallback(async () => {
    const [actividad, usuarios] = await Promise.all([
      api.actividad(),
      role === 'Administrador' ? api.usuarios().catch(() => []) : Promise.resolve([]),
    ])
    return { actividad, usuarios }
  }, [api, role])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedRow, setSelectedRow] = useState<Row | null>(null)

  const userById = useMemo(
    () => new Map((remote.data?.usuarios ?? []).map(u => [Number(u.id), u])),
    [remote.data?.usuarios],
  )

  const resolveUserName = useCallback((row: Row): string => {
    if (row.usuario_nombre) return String(row.usuario_nombre)
    if (row.nombre_usuario) return String(row.nombre_usuario)
    const userId = Number(row.usuario_id)
    const found = userById.get(userId)
    if (found) return found.nombre || found.nombre_usuario
    if (String(userId) === actor.id) return actor.name
    return row.usuario_id != null ? `Usuario #${row.usuario_id}` : 'Sin usuario'
  }, [userById, actor.id, actor.name])

  const filtered = useMemo(() => {
    const list = remote.data?.actividad ?? []
    const q = query.trim().toLocaleLowerCase()
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00-05:00`).getTime() : null
    const toTime = toDate ? new Date(`${toDate}T23:59:59.999-05:00`).getTime() : null

    return list.filter(row => {
      if (fromTime !== null || toTime !== null) {
        const rowTime = row.fecha_hora ? new Date(String(row.fecha_hora)).getTime() : NaN
        if (Number.isNaN(rowTime)) return false
        if (fromTime !== null && rowTime < fromTime) return false
        if (toTime !== null && rowTime > toTime) return false
      }
      if (!q) return true
      const userName = resolveUserName(row)
      const userAccount = userById.get(Number(row.usuario_id))?.nombre_usuario ?? ''
      const haystack = `${row.id ?? ''} ${row.usuario_id ?? ''} ${userName} ${userAccount} ${row.operacion ?? ''}`.toLocaleLowerCase()
      return haystack.includes(q)
    })
  }, [remote.data?.actividad, query, fromDate, toDate, resolveUserName, userById])

  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2>Registro de actividad</h2>
      <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar actividad" title="Recargar actividad" onClick={remote.reload}>
        <span aria-hidden="true">↻</span>
      </Button>
    </div>
    <RemoteStatus {...remote} />
    {remote.data && <>
      <div className="activity-filters-grid">
        <Input
          label="Buscar por ID de operación, ID o nombre de usuario, o tipo de operación"
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <Input label="Desde" type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <Input label="Hasta" type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
        <div className="users-search-actions">
          <Button
            variant="danger"
            className="icon-button"
            aria-label="Limpiar filtros de actividad"
            title="Limpiar filtros"
            onClick={() => { setQuery(''); setFromDate(''); setToDate('') }}
          >
            <span aria-hidden="true">✕</span>
          </Button>
        </div>
      </div>
      {filtered.length > 0 ? (
        <TableContainer label="Tabla de operaciones registradas">
          <table className="data-table data-table--left">
            <caption className="sr-only">Operaciones de auditoría con fecha, acción y responsable</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Fecha y hora</th>
                <th scope="col">Operación</th>
                <th scope="col">Usuario</th>
                <th scope="col" className="table-col-actions">Detalles</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(row => {
                const userName = resolveUserName(row)
                return (
                  <tr key={row.id}>
                    <th scope="row">#{row.id}</th>
                    <td>{formatShortDateTime(row.fecha_hora)}</td>
                    <td><Badge tone="neutral">{String(row.operacion ?? '')}</Badge></td>
                    <td>{userName}</td>
                    <td className="table-col-actions">
                      <Button
                        variant="secondary"
                        aria-label={`Ver detalles de la operación #${row.id}`}
                        onClick={() => setSelectedRow(row)}
                      >
                        Ver detalles
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <EmptyState title="No hay actividad visible">No se encontraron operaciones con los filtros seleccionados.</EmptyState>
      )}
      {selectedRow && (
        <Modal title={`Detalles de la operación #${selectedRow.id}`} busy={false} close={() => setSelectedRow(null)}>
          <DataDetails
            value={{
              id: selectedRow.id,
              operacion: selectedRow.operacion ?? null,
              usuario: resolveUserName(selectedRow),
              usuario_id: selectedRow.usuario_id ?? null,
              fecha_hora: formatShortDateTime(selectedRow.fecha_hora),
              version_documento_id: selectedRow.version_documento_id ?? null,
              ...(selectedRow.sesion_id !== undefined ? { sesion_id: selectedRow.sesion_id } : {}),
              ...(selectedRow.antes !== undefined ? { antes: selectedRow.antes } : {}),
              ...(selectedRow.despues !== undefined ? { despues: selectedRow.despues } : {}),
            }}
          />
        </Modal>
      )}
    </>}
  </Panel>
}
