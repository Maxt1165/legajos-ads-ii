import { useCallback, useMemo, useRef, useState } from 'react'
import type { Api } from '../../api/client'
import type { Resource, Row } from '../../api/resources'
import { useSession } from '../../auth/context'
import { ActionLink, Badge, Button, EmptyState, FormFeedback, Input, Notice, Panel, Select, TableContainer, Textarea } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { date as formatDate, shortDate } from '../../lib/format'
import { href, readRouteParam } from '../../app/navigation'
import type { RouteId } from '../../app/navigation'
import { Action, DataDetails, Editor, Modal, PresentationEditor, RemoteStatus, ResourcePanel } from './RemotePanel'
import { relationLabel } from './relationLabel'
import { Catalog } from './Catalog'
import { Evaluation } from './Evaluation'
import { PublishedReportsView, RubrosTable, type JsonObject } from './ResultReportView'
import { definitions, sortComisionesDesc, sortConvocatoriasDesc, statusLabel } from './schema'
import { emptyOrgSelection, matchesOrg } from './cascade.ts'
import type { OrgSelection } from './cascade.ts'
import { OrgFilters } from './CascadeFilters.tsx'

const adminResources: Resource[] = ['docentes','facultades','departamentos','tipos-documento','tablas','rubros','subrubros','items','convocatorias','comisiones','miembros-comision','asignaciones-comision']
const ownerResources: Resource[] = ['meritos','documentos','postulaciones','presentaciones','subsanaciones']
const reviewerResources: Resource[] = ['evaluaciones','pruebas','validaciones','observaciones']

function ResourceTabs({ api, resources, label, admin, teacher, extraTab, tabLabels, navActions }: { api: Api; resources: Resource[]; label: string; admin: boolean; teacher: boolean; extraTab?: { id: string; label: string; content: React.ReactNode }; tabLabels?: Partial<Record<Resource, string>>; navActions?: React.ReactNode }) {
  const [active, setActive] = useState<string>(resources[0])
  const currentResource = resources.find(r => r === active)
  const nav = (
    <nav className="task-tabs" aria-label={label}>
      {resources.map(r => (
        <button key={r} type="button" aria-current={active === r ? 'page' : undefined} onClick={() => setActive(r)}>
          {tabLabels?.[r] ?? definitions[r].title}
        </button>
      ))}
      {extraTab && (
        <button type="button" aria-current={active === extraTab.id ? 'page' : undefined} onClick={() => setActive(extraTab.id)}>
          {extraTab.label}
        </button>
      )}
    </nav>
  )
  return <div className="ui-stack">
    {navActions ? <div className="panel-header-row">{nav}{navActions}</div> : nav}
    {currentResource ? (
      !teacher && (currentResource === 'evaluaciones' || currentResource === 'asignaciones-comision' || currentResource === 'postulaciones') ? (
        <GroupedExpedientesPanel
          key={currentResource}
          api={api}
          resource={currentResource}
          writable={currentResource === 'evaluaciones' ? false : (admin ? adminResources.includes(currentResource) : reviewerResources.includes(currentResource))}
          titleOverride={tabLabels?.[currentResource]}
        />
      ) : (
        <ResourcePanel
          key={currentResource}
          api={api}
          resource={currentResource}
          writable={admin ? adminResources.includes(currentResource) : teacher ? ownerResources.includes(currentResource) : reviewerResources.includes(currentResource)}
          review={!teacher}
        />
      )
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
  if (route === 'registro') return <div className="ui-stack"><OpenRecord api={api} /><ResourceTabs key="registro" api={api} resources={['meritos','documentos']} label="Secciones de mi legajo" admin={admin} teacher={teacher} /></div>
  if (route === 'presentacion') return <TeacherConvocatoriasView api={api} writable={teacher || admin} />
  if (route === 'estado') return <TeacherSeguimientoView api={api} teacher={teacher} writable={teacher || admin} />
  if (route === 'subsanacion') return <ResourceTabs key="subsanacion" api={api} resources={['observaciones','documentos','subsanaciones']} label="Gestión de subsanaciones" admin={admin} teacher={teacher} />
  if (route === 'resultados') return <Results api={api} />
  if (route === 'consulta') return (
    <ResourceTabs
      key="consulta"
      api={api}
      resources={['postulaciones', 'evaluaciones']}
      tabLabels={{ postulaciones: 'Postulaciones', evaluaciones: 'Evaluaciones empezadas' }}
      label="Legajos asignados"
      admin={admin}
      teacher={teacher}
    />
  )
  if (route === 'documentos') return <ReviewerDocumentsView api={api} writable={!teacher} review={!teacher} />
  if (route === 'calificacion' || route === 'recomendaciones') return <GradingTabs api={api} admin={admin} teacher={teacher} />
  if (route === 'informes') return <ReportsPanel api={api} review={!teacher} />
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
  const [selectedAsig] = useState(() => readRouteParam('asignacion') ?? '')
  const initialEvalParam = useMemo(() => readRouteParam('evaluacion') ?? '', [])
  const loadEvals = useCallback(async () => {
    const [evaluaciones, asignaciones, postulaciones, convocatorias, legajos, docentes, pruebas] = await Promise.all([
      api.all('evaluaciones'),
      api.all('asignaciones-comision').catch(() => []),
      api.all('postulaciones').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.all('legajos').catch(() => []),
      api.all('docentes').catch(() => []),
      api.all('pruebas').catch(() => []),
    ])
    return { evaluaciones, asignaciones, postulaciones, convocatorias, legajos, docentes, pruebas }
  }, [api])
  const remote = useApiRemote(api, loadEvals)

  const effectiveAsigId = useMemo(() => {
    if (selectedAsig) return selectedAsig
    if (initialEvalParam && remote.data) {
      const ev = remote.data.evaluaciones.find(e => String(e.id) === initialEvalParam)
      if (ev) return String(ev.id_comision_asignada)
    }
    return ''
  }, [selectedAsig, initialEvalParam, remote.data])

  const activeEval = useMemo(() => {
    if (!effectiveAsigId || !remote.data) return undefined
    return remote.data.evaluaciones.find(e => String(e.id_comision_asignada) === effectiveAsigId)
  }, [effectiveAsigId, remote.data])

  const selectedEval = activeEval ? String(activeEval.id) : ''

  const labelForAsig = (a: Row) => {
    const post = remote.data?.postulaciones.find(p => p.id === a.id_postulacion)
    const conv = post ? remote.data?.convocatorias.find(c => c.id === post.id_convocatoria) : undefined
    const legajo = post ? remote.data?.legajos.find(l => l.id === post.id_legajo) : undefined
    const doc = legajo ? remote.data?.docentes.find(d => d.id === legajo.id_docente) : undefined
    const ev = remote.data?.evaluaciones.find(e => Number(e.id_comision_asignada) === Number(a.id))
    const teacherName = doc ? `${String(doc.nombres)} ${String(doc.apellidos)}` : `Expediente #${a.id}`
    const convText = conv?.num_resolucion ? ` · ${String(conv.num_resolucion)}` : ''
    const statusText = ev ? (ev.fecha_conclusion ? 'Concluida' : 'En curso') : 'Sin iniciar'
    return `${teacherName}${convText} · ${statusText}`
  }

  const evalIdNum = selectedEval ? Number(selectedEval) : null
  const pruebaIds = useMemo(() => {
    if (evalIdNum == null || !remote.data) return null
    return new Set(remote.data.pruebas.filter(p => Number(p.id_evaluacion_legajo) === evalIdNum).map(p => Number(p.id)))
  }, [remote.data, evalIdNum])

  const selectedAssignment = useMemo(
    () => (effectiveAsigId && remote.data ? remote.data.asignaciones.find(a => String(a.id) === effectiveAsigId) : undefined),
    [effectiveAsigId, remote.data],
  )

  return <div className="ui-stack">
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <div className="ui-stack">
          <h2>Calificación de expediente</h2>
          {selectedAssignment && <p className="ui-muted">{labelForAsig(selectedAssignment)}</p>}
        </div>
        <ActionLink href={href('consulta')}>Ir a Legajos asignados</ActionLink>
      </div>
      <RemoteStatus {...remote} />
      {remote.data && !effectiveAsigId && (
        <Notice>
          {remote.data.asignaciones.length
            ? 'Selecciona un expediente desde «Legajos asignados» para iniciar o continuar su calificación.'
            : 'No hay expedientes asignados a tu comisión.'}
        </Notice>
      )}
    </Panel>
    {effectiveAsigId && (
      <>
        <nav className="task-tabs" aria-label="Calificación y pruebas">
          {gradingTabs.map(item => (
            <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} onClick={() => setTab(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>
        {tab === 'calificar' ? (
          <Evaluation
            api={api}
            selectedId={selectedEval}
            assignmentId={Number(effectiveAsigId)}
            onCreated={() => { api.invalidate(); remote.reload() }}
          />
        ) : !selectedEval ? (
          <Notice>Califica al menos un rubro en «Calificar expediente» para iniciar la evaluación y habilitar esta pestaña.</Notice>
        ) : tab === 'evaluaciones-merito' && evalIdNum != null ? (
          <MeritScoresPanel key={selectedEval} api={api} evalId={evalIdNum} />
        ) : (
          <ResourcePanel
            key={`${tab}-${selectedEval}`}
            api={api}
            resource={tab}
            writable={admin ? adminResources.includes(tab) : teacher ? ownerResources.includes(tab) : reviewerResources.includes(tab)}
            review={!teacher}
            presetValues={tab === 'pruebas' && selectedEval ? { id_evaluacion_legajo: selectedEval } : undefined}
            onChanged={tab === 'pruebas' ? () => { api.invalidate(); remote.reload() } : undefined}
            filterRows={row => {
              if (evalIdNum == null) return true
              if (tab === 'detalles-prueba') return pruebaIds ? pruebaIds.has(Number(row.id_evaluacion_prueba)) : false
              return Number(row.id_evaluacion_legajo) === evalIdNum
            }}
          />
        )}
      </>
    )}
  </div>
}

function MeritScoresPanel({ api, evalId }: { api: Api; evalId: number }) {
  const load = useCallback(async () => {
    const [scores, presentaciones, meritos, evaluaciones, asignaciones, postulaciones, convocatorias] = await Promise.all([
      api.all('evaluaciones-merito', { id_evaluacion_legajo: evalId }),
      api.all('presentaciones').catch(() => []),
      api.all('meritos').catch(() => []),
      api.all('evaluaciones').catch(() => []),
      api.all('asignaciones-comision').catch(() => []),
      api.all('postulaciones').catch(() => []),
      api.all('convocatorias').catch(() => []),
    ])
    return {
      scores: scores.filter(s => Number(s.id_evaluacion_legajo) === evalId),
      presentaciones,
      meritos,
      evaluaciones,
      asignaciones,
      postulaciones,
      convocatorias,
    }
  }, [api, evalId])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')

  const groups = useMemo(() => {
    if (!remote.data) return []
    const { scores, presentaciones, meritos, evaluaciones, asignaciones, postulaciones, convocatorias } = remote.data
    const presById = new Map(presentaciones.map(p => [Number(p.id), p]))
    const meritById = new Map(meritos.map(m => [Number(m.id), m]))
    const evalById = new Map(evaluaciones.map(e => [Number(e.id), e]))
    const asigById = new Map(asignaciones.map(a => [Number(a.id), a]))
    const postById = new Map(postulaciones.map(p => [Number(p.id), p]))
    const convById = new Map(convocatorias.map(c => [Number(c.id), c]))
    const q = query.trim().toLocaleLowerCase()

    type Bucket = { key: string; conv?: Row; convName: string; items: { score: Row; pres?: Row; merit?: Row }[] }
    const byConv = new Map<string, Bucket>()
    for (const score of scores) {
      const pres = presById.get(Number(score.id_presentacion_m))
      const merit = pres ? meritById.get(Number(pres.id_registro_merito)) : undefined
      const ev = evalById.get(Number(score.id_evaluacion_legajo))
      const asig = ev ? asigById.get(Number(ev.id_comision_asignada)) : undefined
      const post = pres ? postById.get(Number(pres.id_postulacion)) : asig ? postById.get(Number(asig.id_postulacion)) : undefined
      const conv = post ? convById.get(Number(post.id_convocatoria)) : undefined
      const title = merit?.descripcion ? String(merit.descripcion) : `Mérito presentado #${score.id_presentacion_m}`
      if (q && !title.toLocaleLowerCase().includes(q)) continue
      const convKey = conv ? String(conv.id) : 'sin-convocatoria'
      const convName = conv
        ? `${conv.num_resolucion ? String(conv.num_resolucion) : `Convocatoria #${conv.id}`} · ${conv.tipo_proceso ? 'Promoción' : 'Ratificación'}`
        : 'Sin convocatoria'
      if (!byConv.has(convKey)) byConv.set(convKey, { key: convKey, conv, convName, items: [] })
      byConv.get(convKey)!.items.push({ score, pres, merit })
    }
    const ordered = sortConvocatoriasDesc(
      [...byConv.values()].map(g => g.conv).filter((c): c is Row => Boolean(c)),
    ).map(c => byConv.get(String(c.id))!)
    const sinConv = byConv.get('sin-convocatoria')
    return sinConv ? [...ordered, sinConv] : ordered
  }, [remote.data, query])

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>Puntajes de méritos</h2>
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar puntajes de méritos" title="Recargar puntajes de méritos" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <RemoteStatus {...remote} />
      {remote.data && (
        <>
          <Input label="Buscar mérito" type="search" value={query} onChange={e => setQuery(e.target.value)} />
          {!groups.length && (
            <EmptyState title="No hay puntajes de méritos">Califica los méritos presentados en «Calificar expediente» para ver sus puntajes.</EmptyState>
          )}
          {groups.map(group => (
            <details key={group.key} open className="remote-record ui-stack">
              <summary className="panel-header-row">
                <strong>{group.convName}</strong>
                <Badge tone="info">{group.items.length} {group.items.length === 1 ? 'mérito' : 'méritos'}</Badge>
              </summary>
              <div className="ui-stack group-level-dept">
                {group.items.map(({ score, pres, merit }) => (
                  <article key={score.id} className="remote-record ui-stack">
                    <h3>{merit?.descripcion ? String(merit.descripcion) : `Mérito presentado #${score.id_presentacion_m}`}</h3>
                    <dl className="remote-details">
                      {pres?.cantidad_declarada != null && (
                        <div><dt>Cantidad declarada</dt><dd>{String(pres.cantidad_declarada)}</dd></div>
                      )}
                      <div><dt>Cantidad acreditada</dt><dd><DataDetails value={score.cantidad_acreditada ?? null} /></dd></div>
                      <div><dt>Puntaje propuesto</dt><dd><DataDetails value={score.puntaje_calculado ?? null} /></dd></div>
                      <div><dt>Puntaje asignado</dt><dd><DataDetails value={score.puntaje_asignado ?? null} /></dd></div>
                    </dl>
                  </article>
                ))}
              </div>
            </details>
          ))}
        </>
      )}
    </Panel>
  )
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
    const [docentes, departamentos, facultades, legajos, meritos, postulaciones, convocatorias] = await Promise.all([
      api.all('docentes'),
      api.all('departamentos'),
      api.all('facultades'),
      writable ? Promise.resolve([] as Row[]) : api.all('legajos').catch(() => []),
      writable ? Promise.resolve([] as Row[]) : api.all('meritos').catch(() => []),
      writable ? Promise.resolve([] as Row[]) : api.all('postulaciones').catch(() => []),
      writable ? Promise.resolve([] as Row[]) : api.all('convocatorias').catch(() => []),
    ])
    return { docentes, departamentos, facultades, legajos, meritos, postulaciones, convocatorias }
  }, [api, writable])
  const { actor } = useSession()
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [org, setOrg] = useState<OrgSelection>(emptyOrgSelection)
  const [viewing, setViewing] = useState<Row | null>(null)
  const [viewingLegajo, setViewingLegajo] = useState<Row | null>(null)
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
    const normalize = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
    const q = normalize(query.trim())
    return (remote.data?.docentes ?? []).filter(r => {
      if (!writable && actor.teacherId && String(r.id) === actor.teacherId) return false
      const dept = deptById.get(Number(r.id_departamento))
      if (!matchesOrg(org, { facultad: String(dept?.id_facultad ?? ''), departamento: String(dept?.id ?? '') })) return false
      if (!q) return true
      const shortName = formatShortTeacherName(r.nombres, r.apellidos)
      const text = normalize(`${shortName} ${r.nombres ?? ''} ${r.apellidos ?? ''} ${r.dni ?? ''} ${r.modalidad ?? ''}`)
      return text.includes(q)
    })
  }, [remote.data?.docentes, deptById, query, org, writable, actor.teacherId])

  function saved() {
    setEditing(null)
    setMessage('Datos del docente guardados.')
    api.invalidate()
  }

  return <Panel className="ui-stack">
    <div className="panel-header-row">
      <h2>{writable ? 'Docentes' : 'Docentes asignados'}</h2>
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
      <OrgFilters
        facultades={remote.data.facultades}
        departamentos={remote.data.departamentos}
        value={org}
        onChange={setOrg}
      />
      <Input label="Buscar docente por nombre, DNI o modalidad" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {!filtered.length && <EmptyState title="No hay docentes para mostrar">Cambia los filtros o registra un docente.</EmptyState>}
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
                  {!writable && (
                    <Button variant="secondary" onClick={() => setViewingLegajo(row)}>
                      Ver legajo
                    </Button>
                  )}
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
      {viewingLegajo && (() => {
        const legajo = remote.data.legajos.find(l => Number(l.id_docente) === Number(viewingLegajo.id))
        const legajoMeritos = legajo ? remote.data.meritos.filter(m => Number(m.id_legajo) === Number(legajo.id)) : []
        const legajoPosts = legajo ? remote.data.postulaciones.filter(p => Number(p.id_legajo) === Number(legajo.id)) : []
        return (
          <Modal title={`Legajo · ${formatShortTeacherName(viewingLegajo.nombres, viewingLegajo.apellidos)}`} busy={false} close={() => setViewingLegajo(null)}>
            <div className="ui-stack">
              {!legajo ? (
                <Notice>Este docente aún no tiene un legajo registrado.</Notice>
              ) : (
                <>
                  <dl className="remote-details">
                    <div><dt>Legajo</dt><dd>#{String(legajo.id)}</dd></div>
                    <div><dt>Fecha de apertura</dt><dd>{legajo.fecha_apertura ? shortDate(String(legajo.fecha_apertura)) : 'Sin fecha'}</dd></div>
                  </dl>
                  <div className="ui-stack">
                    <h3>Postulaciones ({legajoPosts.length})</h3>
                    {!legajoPosts.length && <p className="ui-muted">Sin postulaciones registradas.</p>}
                    {legajoPosts.map(p => {
                      const conv = remote.data!.convocatorias.find(c => Number(c.id) === Number(p.id_convocatoria))
                      return (
                        <div key={p.id} className="remote-record">
                          <strong>{conv?.num_resolucion ? String(conv.num_resolucion) : `Convocatoria #${p.id_convocatoria}`}</strong>
                          {' · '}
                          {p.categoria_solicitada ? `Promoción (${String(p.categoria_solicitada)})` : 'Ratificación'}
                        </div>
                      )
                    })}
                  </div>
                  <div className="ui-stack">
                    <h3>Méritos registrados ({legajoMeritos.length})</h3>
                    {!legajoMeritos.length && <p className="ui-muted">Sin méritos registrados.</p>}
                    {legajoMeritos.map(m => (
                      <div key={m.id} className="remote-record">
                        <strong>{String(m.descripcion ?? `Mérito #${m.id}`)}</strong>
                        {m.fecha_merito ? <span className="ui-muted"> · {shortDate(String(m.fecha_merito))}</span> : null}
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div className="ui-inline">
                <Button variant="secondary" onClick={() => setViewingLegajo(null)}>Cerrar</Button>
              </div>
            </div>
          </Modal>
        )
      })()}
      {editing && (
        <Editor
          api={api}
          resource="docentes"
          row={editing === 'new' ? undefined : editing}
          choices={{ departamentos: remote.data.departamentos, facultades: remote.data.facultades }}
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
    return q ? list.filter(r => String(r.nombre ?? '').toLocaleLowerCase().includes(q)) : list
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
      <Input label="Buscar facultad por nombre" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {rows.length > 0 ? (
        <TableContainer label="Tabla de facultades">
          <table className="data-table data-table--left">
            <caption className="sr-only">Listado de facultades</caption>
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                {writable && <th scope="col" className="table-col-actions">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id}>
                  <th scope="row">{String(row.nombre ?? '')}</th>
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
  const [facultyFilter, setFacultyFilter] = useState('')
  const [editing, setEditing] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const facById = useMemo(
    () => new Map((remote.data?.facultades ?? []).map(f => [Number(f.id), f])),
    [remote.data?.facultades],
  )

  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    return (remote.data?.departamentos ?? []).filter(r => {
      const fac = facById.get(Number(r.id_facultad))
      const facIdStr = String(fac?.id ?? r.id_facultad ?? '')
      if (facultyFilter && facIdStr !== facultyFilter) return false
      if (!q) return true
      return `${r.nombre ?? ''} ${fac?.nombre ?? ''}`.toLocaleLowerCase().includes(q)
    })
  }, [remote.data?.departamentos, facById, query, facultyFilter])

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
      <Select label="Facultad" value={facultyFilter} onChange={e => setFacultyFilter(e.target.value)}>
        <option value="">Todas las facultades</option>
        {remote.data.facultades.map(f => (
          <option key={f.id} value={String(f.id)}>{String(f.nombre ?? `Facultad #${f.id}`)}</option>
        ))}
      </Select>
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
    {tab === 'convocatorias' ? (
      <ConvocatoriasByFacultyPanel api={api} writable={writable} />
    ) : tab === 'comisiones' ? (
      <CommissionsByConvocationPanel api={api} writable={writable} />
    ) : tab === 'miembros-comision' ? (
      <CommissionMembersPanel api={api} writable={writable} />
    ) : tab === 'asignaciones-comision' ? (
      <GroupedExpedientesPanel api={api} resource="asignaciones-comision" writable={writable} />
    ) : (
      <ResourcePanel key={tab} api={api} resource={tab} writable={writable} review={review} />
    )}
  </div>
}

function GroupedExpedientesPanel({ api, resource, writable, titleOverride }: { api: Api; resource: 'asignaciones-comision' | 'evaluaciones' | 'postulaciones'; writable: boolean; titleOverride?: string }) {
  const definition = definitions[resource]
  const panelTitle = titleOverride ?? definition.title
  const load = useCallback(async () => {
    const [rows, facultades, departamentos, convocatorias, comisiones, postulaciones, legajos, docentes, asignaciones, miembros, usuarios, meritos, evaluaciones, presentaciones, validaciones] = await Promise.all([
      api.all(resource),
      api.all('facultades').catch(() => []),
      api.all('departamentos').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.all('comisiones').catch(() => []),
      resource === 'postulaciones' ? Promise.resolve([] as Row[]) : api.all('postulaciones').catch(() => []),
      api.all('legajos').catch(() => []),
      api.all('docentes').catch(() => []),
      resource === 'asignaciones-comision' ? Promise.resolve([] as Row[]) : api.all('asignaciones-comision').catch(() => []),
      resource === 'asignaciones-comision' ? api.all('miembros-comision').catch(() => []) : Promise.resolve([] as Row[]),
      resource === 'asignaciones-comision' ? api.usuarios().catch(() => []) : Promise.resolve([]),
      resource === 'postulaciones' ? api.all('meritos').catch(() => []) : Promise.resolve([] as Row[]),
      (resource === 'postulaciones' || (resource === 'asignaciones-comision' && !writable)) ? api.all('evaluaciones').catch(() => []) : Promise.resolve([] as Row[]),
      resource === 'postulaciones' ? api.all('presentaciones').catch(() => []) : Promise.resolve([] as Row[]),
      resource === 'postulaciones' ? api.all('validaciones').catch(() => []) : Promise.resolve([] as Row[]),
    ])
    const resolvedPostulaciones = resource === 'postulaciones' ? rows : postulaciones
    const resolvedAsignaciones = resource === 'asignaciones-comision' ? rows : asignaciones
    return {
      rows,
      meritos,
      evaluaciones,
      presentaciones,
      validaciones,
      choices: {
        facultades,
        departamentos,
        convocatorias,
        comisiones,
        postulaciones: resolvedPostulaciones,
        legajos,
        docentes,
        'asignaciones-comision': resolvedAsignaciones,
        'miembros-comision': miembros,
        usuarios: usuarios.map(u => ({ ...u } as Row)),
      } as Partial<Record<Resource | 'usuarios', Row[]>>,
    }
  }, [api, resource, writable])

  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [org, setOrg] = useState<OrgSelection>(emptyOrgSelection)
  const [pendingFilter, setPendingFilter] = useState<'' | 'por-validar' | 'por-calificar'>('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [editor, setEditor] = useState<Row | 'new' | null>(null)
  const [viewingTeacher, setViewingTeacher] = useState<Row | null>(null)
  const [viewingLegajo, setViewingLegajo] = useState<Row | null>(null)
  const [message, setMessage] = useState('')

  const normalize = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
  const q = normalize(query.trim())

  const convGroups = useMemo(() => {
    if (!remote.data) return []
    const { rows, choices, evaluaciones, presentaciones, validaciones } = remote.data
    const facById = new Map((choices.facultades ?? []).map(f => [Number(f.id), f]))
    const deptById = new Map((choices.departamentos ?? []).map(d => [Number(d.id), d]))
    const convById = new Map((choices.convocatorias ?? []).map(c => [Number(c.id), c]))
    const comById = new Map((choices.comisiones ?? []).map(c => [Number(c.id), c]))
    const postById = new Map((choices.postulaciones ?? []).map(p => [Number(p.id), p]))
    const legajoById = new Map((choices.legajos ?? []).map(l => [Number(l.id), l]))
    const docById = new Map((choices.docentes ?? []).map(d => [Number(d.id), d]))
    const asigById = new Map((choices['asignaciones-comision'] ?? []).map(a => [Number(a.id), a]))
    const asigByPostId = new Map((choices['asignaciones-comision'] ?? []).map(a => [Number(a.id_postulacion), a]))
    const evalByAsigId = new Map(evaluaciones.map(e => [Number(e.id_comision_asignada), e]))
    const valByPresId = new Map(validaciones.map(v => [Number(v.id_presentacion_m), v]))

    type ConvBucket = { key: string; conv?: Row; convName: string; items: Row[] }
    const byConv = new Map<string, ConvBucket>()

    const orderedRows = [...rows].sort((a, b) => Number(b.id) - Number(a.id))
    for (const row of orderedRows) {
      const asig = resource === 'evaluaciones' ? asigById.get(Number(row.id_comision_asignada)) : resource === 'asignaciones-comision' ? row : undefined
      const post = resource === 'postulaciones' ? row : asig ? postById.get(Number(asig.id_postulacion)) : undefined
      const com = asig ? comById.get(Number(asig.id_comision)) : undefined
      const legajo = post ? legajoById.get(Number(post.id_legajo)) : undefined
      const doc = legajo ? docById.get(Number(legajo.id_docente)) : undefined
      const conv = post ? convById.get(Number(post.id_convocatoria)) : com ? convById.get(Number(com.id_convocatoria)) : undefined
      const dept = deptById.get(Number(com?.id_departamento ?? doc?.id_departamento))
      const fac = facById.get(Number(dept?.id_facultad ?? conv?.id_facultad))
      if (!matchesOrg(org, { facultad: String(fac?.id ?? ''), departamento: String(dept?.id ?? '') })) continue

      if (resource === 'postulaciones' && pendingFilter) {
        if (pendingFilter === 'por-validar') {
          const postPres = presentaciones.filter(p => Number(p.id_postulacion) === Number(row.id))
          const hasPendingVal = postPres.some(p => {
            const v = valByPresId.get(Number(p.id))
            return !v || v.decision == null
          })
          if (!hasPendingVal) continue
        } else if (pendingFilter === 'por-calificar') {
          const asigForPost = asigByPostId.get(Number(row.id))
          const ev = asigForPost ? evalByAsigId.get(Number(asigForPost.id)) : undefined
          if (ev && ev.fecha_conclusion) continue
        }
      }

      const convKey = conv ? String(conv.id) : 'sin-convocatoria'
      const facShort = fac ? formatFacultyShortName(fac.nombre) : ''
      const convName = conv
        ? `${conv.num_resolucion ? String(conv.num_resolucion) : `Convocatoria #${conv.id}`}${facShort ? ` · ${facShort}` : ''} · ${conv.tipo_proceso ? 'Promoción' : 'Ratificación'}`
        : 'Sin convocatoria'

      if (q) {
        const teacherName = doc ? `${String(doc.nombres ?? '')} ${String(doc.apellidos ?? '')}` : ''
        const procText = conv ? (conv.tipo_proceso ? 'promocion' : 'ratificacion') : ''
        const haystack = normalize(`${teacherName} ${doc?.dni ?? ''} ${conv?.num_resolucion ?? ''} ${procText}`)
        if (!haystack.includes(q)) continue
      }

      if (!byConv.has(convKey)) byConv.set(convKey, { key: convKey, conv, convName, items: [] })
      byConv.get(convKey)!.items.push(row)
    }

    const orderedConvs = sortConvocatoriasDesc(
      [...byConv.values()].map(g => g.conv).filter((c): c is Row => Boolean(c)),
    ).map(c => byConv.get(String(c.id))!)
    const sinConv = byConv.get('sin-convocatoria')
    return sinConv ? [...orderedConvs, sinConv] : orderedConvs
  }, [remote.data, resource, q, org, pendingFilter])

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>{panelTitle}</h2>
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label={`Recargar ${panelTitle.toLowerCase()}`} title={`Recargar ${panelTitle.toLowerCase()}`} onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <RemoteStatus {...remote} />
      <FormFeedback message={message} />
      {remote.data && (
        <>
          {writable && definition.create && (
            <div className="ui-inline">
              <Button onClick={() => { setMessage(''); setEditor('new') }}>+ Añadir {definition.singular}</Button>
            </div>
          )}
          <OrgFilters
            facultades={remote.data.choices.facultades ?? []}
            departamentos={remote.data.choices.departamentos ?? []}
            value={org}
            onChange={setOrg}
            extra={resource === 'postulaciones' ? (
              <Select label="Pendientes" value={pendingFilter} onChange={e => setPendingFilter(e.target.value as '' | 'por-validar' | 'por-calificar')}>
                <option value="">Todas</option>
                <option value="por-validar">Postulaciones por validar</option>
                <option value="por-calificar">Postulaciones por terminar de calificar</option>
              </Select>
            ) : undefined}
          />
          <Input label="Buscar por docente, DNI o convocatoria" type="search" value={query} onChange={e => setQuery(e.target.value)} />
          {!convGroups.length && <EmptyState title="No hay registros">Ajusta los filtros o registra un nuevo expediente.</EmptyState>}
          {convGroups.map(convGroup => {
            const convOpen = q ? true : !collapsed[`c-${convGroup.key}`]
            return (
              <details
                key={convGroup.key}
                open={convOpen}
                onToggle={e => {
                  const nextOpen = (e.currentTarget as HTMLDetailsElement).open
                  setCollapsed(prev => ({ ...prev, [`c-${convGroup.key}`]: !nextOpen }))
                }}
                className="remote-record ui-stack"
              >
                <summary className="panel-header-row">
                  <span className="ui-inline">
                    <span className="group-caret" aria-hidden="true">{convOpen ? '▾' : '▸'}</span>
                    <strong>{convGroup.convName}</strong>
                  </span>
                  <Badge tone="info">{convGroup.items.length} {convGroup.items.length === 1 ? 'expediente' : 'expedientes'}</Badge>
                </summary>
                <div className="ui-stack group-level-dept">
                  {convGroup.items.map(row => {
                    const choices = remote.data!.choices
                    const asig = resource === 'evaluaciones'
                      ? choices['asignaciones-comision']?.find(a => Number(a.id) === Number(row.id_comision_asignada))
                      : resource === 'asignaciones-comision' ? row : undefined
                    const post = resource === 'postulaciones'
                      ? row
                      : asig ? choices.postulaciones?.find(p => Number(p.id) === Number(asig.id_postulacion)) : undefined
                    const legajo = post ? choices.legajos?.find(l => Number(l.id) === Number(post.id_legajo)) : undefined
                    const doc = legajo ? choices.docentes?.find(d => Number(d.id) === Number(legajo.id_docente)) : undefined
                    const cardTitle = doc ? `${String(doc.nombres)} ${String(doc.apellidos)}` : relationLabel(resource, row, choices)
                    return (
                            <article key={row.id} className="remote-record ui-stack">
                              <div className="panel-header-row">
                                <h3>{cardTitle}</h3>
                                {statusLabel(resource, row) && (
                                  <Badge tone={row.estado === '2' ? 'danger' : row.estado === '0' ? 'success' : 'info'}>
                                    {statusLabel(resource, row)}
                                  </Badge>
                                )}
                              </div>
                              <dl className="remote-details">
                                {definition.fields
                                  .filter(f => !(statusLabel(resource, row) && f.key === 'estado'))
                                  .map(f => {
                                    const related = f.relation ? choices[f.relation]?.find(r => r.id === row[f.key]) : undefined
                                    let display: React.ReactNode
                                    if (f.relation) {
                                      if (!related) {
                                        display = row[f.key] == null ? 'Sin registrar' : `#${row[f.key]}`
                                      } else if (f.key === 'id_postulacion') {
                                        display = related.categoria_solicitada
                                          ? `Promoción (${String(related.categoria_solicitada)})`
                                          : 'Ratificación'
                                      } else if (f.key === 'id_legajo') {
                                        display = `#${String(related.id)}${related.fecha_apertura ? ` · Apertura: ${shortDate(String(related.fecha_apertura))}` : ''}`
                                      } else {
                                        display = relationLabel(f.relation, related, choices)
                                      }
                                    } else if (f.type === 'datetime-local' && row[f.key] != null) {
                                      display = formatDate(String(row[f.key]))
                                    } else if (f.type === 'date' && row[f.key] != null) {
                                      display = shortDate(String(row[f.key]))
                                    } else {
                                      display = <DataDetails value={row[f.key] ?? null} />
                                    }
                                    return (
                                      <div key={f.key}>
                                        <dt>{f.label}</dt>
                                        <dd>{display}</dd>
                                      </div>
                                    )
                                  })}
                              </dl>
                              {resource === 'asignaciones-comision' && !writable && (() => {
                                const evalRow = remote.data!.evaluaciones.find(e => Number(e.id_comision_asignada) === Number(row.id))
                                return (
                                  <div className="ui-inline">
                                    <ActionLink href={post ? `${href('documentos')}?postulacion=${post.id}` : href('documentos')}>
                                      Revisión documental
                                    </ActionLink>
                                    <ActionLink href={evalRow ? `${href('calificacion')}?evaluacion=${evalRow.id}` : `${href('calificacion')}?asignacion=${row.id}`}>
                                      Calificar
                                    </ActionLink>
                                  </div>
                                )
                              })()}
                              {resource === 'evaluaciones' && (
                                <div className="ui-inline">
                                  <ActionLink href={`${href('calificacion')}?evaluacion=${row.id}`}>
                                    {row.fecha_conclusion ? 'Ver calificación' : 'Continuar calificación'}
                                  </ActionLink>
                                </div>
                              )}
                              {resource === 'postulaciones' && (() => {
                                const asigRow = choices['asignaciones-comision']?.find(a => Number(a.id_postulacion) === Number(row.id))
                                const evalRow = asigRow
                                  ? remote.data!.evaluaciones.find(e => Number(e.id_comision_asignada) === Number(asigRow.id))
                                  : undefined
                                return (
                                  <div className="ui-inline">
                                    {doc && (
                                      <>
                                        <Button variant="secondary" onClick={() => setViewingTeacher(doc)}>Ver datos del docente</Button>
                                        <Button variant="secondary" onClick={() => setViewingLegajo(doc)}>Ver legajo</Button>
                                      </>
                                    )}
                                    <ActionLink href={`${href('documentos')}?postulacion=${row.id}`}>
                                      Revisión documental
                                    </ActionLink>
                                    {asigRow && (
                                      <ActionLink href={evalRow ? `${href('calificacion')}?evaluacion=${evalRow.id}` : `${href('calificacion')}?asignacion=${asigRow.id}`}>
                                        Calificar
                                      </ActionLink>
                                    )}
                                  </div>
                                )
                              })()}
                            </article>
                    )
                  })}
                </div>
              </details>
            )
          })}
        </>
      )}
      {viewingTeacher && remote.data && (
        <Modal title={`Datos del docente · ${formatShortTeacherName(viewingTeacher.nombres, viewingTeacher.apellidos)}`} busy={false} close={() => setViewingTeacher(null)}>
          <dl className="remote-details">
            {definitions.docentes.fields.map(f => {
              const dept = (remote.data!.choices.departamentos ?? []).find(d => Number(d.id) === Number(viewingTeacher.id_departamento))
              const fac = dept ? (remote.data!.choices.facultades ?? []).find(fa => Number(fa.id) === Number(dept.id_facultad)) : undefined
              const displayValue = f.key === 'id_departamento'
                ? dept ? `${dept.nombre}${dept.abreviatura ? ` (${dept.abreviatura})` : ''}${fac ? ` · ${fac.nombre}` : ''}` : `#${viewingTeacher.id_departamento}`
                : viewingTeacher[f.key] ?? null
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
      {viewingLegajo && remote.data && (() => {
        const legajo = (remote.data.choices.legajos ?? []).find(l => Number(l.id_docente) === Number(viewingLegajo.id))
        const legajoMeritos = legajo ? remote.data.meritos.filter(m => Number(m.id_legajo) === Number(legajo.id)) : []
        const legajoPosts = legajo ? (remote.data.choices.postulaciones ?? []).filter(p => Number(p.id_legajo) === Number(legajo.id)) : []
        return (
          <Modal title={`Legajo · ${formatShortTeacherName(viewingLegajo.nombres, viewingLegajo.apellidos)}`} busy={false} close={() => setViewingLegajo(null)}>
            <div className="ui-stack">
              {!legajo ? (
                <Notice>Este docente aún no tiene un legajo registrado.</Notice>
              ) : (
                <>
                  <dl className="remote-details">
                    <div><dt>Legajo</dt><dd>#{String(legajo.id)}</dd></div>
                    <div><dt>Fecha de apertura</dt><dd>{legajo.fecha_apertura ? shortDate(String(legajo.fecha_apertura)) : 'Sin fecha'}</dd></div>
                  </dl>
                  <div className="ui-stack">
                    <h3>Postulaciones ({legajoPosts.length})</h3>
                    {!legajoPosts.length && <p className="ui-muted">Sin postulaciones registradas.</p>}
                    {legajoPosts.map(p => {
                      const conv = (remote.data!.choices.convocatorias ?? []).find(c => Number(c.id) === Number(p.id_convocatoria))
                      return (
                        <div key={p.id} className="remote-record">
                          <strong>{conv?.num_resolucion ? String(conv.num_resolucion) : `Convocatoria #${p.id_convocatoria}`}</strong>
                          {' · '}
                          {p.categoria_solicitada ? `Promoción (${String(p.categoria_solicitada)})` : 'Ratificación'}
                        </div>
                      )
                    })}
                  </div>
                  <div className="ui-stack">
                    <h3>Méritos registrados ({legajoMeritos.length})</h3>
                    {!legajoMeritos.length && <p className="ui-muted">Sin méritos registrados.</p>}
                    {legajoMeritos.map(m => (
                      <div key={m.id} className="remote-record">
                        <strong>{String(m.descripcion ?? `Mérito #${m.id}`)}</strong>
                        {m.fecha_merito ? <span className="ui-muted"> · {shortDate(String(m.fecha_merito))}</span> : null}
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div className="ui-inline">
                <Button variant="secondary" onClick={() => setViewingLegajo(null)}>Cerrar</Button>
              </div>
            </div>
          </Modal>
        )
      })()}
      {editor && remote.data && (
        <Editor
          api={api}
          resource={resource}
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

function ConvocatoriasByFacultyPanel({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(async () => {
    const [convocatorias, facultades, tablas] = await Promise.all([
      api.all('convocatorias'),
      api.all('facultades').catch(() => []),
      api.all('tablas').catch(() => []),
    ])
    return {
      convocatorias,
      choices: { convocatorias, facultades, tablas },
    }
  }, [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [facultyFilter, setFacultyFilter] = useState('')
  const [processFilter, setProcessFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [editor, setEditor] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const facById = useMemo(
    () => new Map((remote.data?.choices.facultades ?? []).map(f => [Number(f.id), f])),
    [remote.data?.choices.facultades],
  )
  const tableById = useMemo(
    () => new Map((remote.data?.choices.tablas ?? []).map(t => [Number(t.id), t])),
    [remote.data?.choices.tablas],
  )

  const normalizeSearch = (value: string) =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
  const q = normalizeSearch(query.trim())

  const groups = useMemo(() => {
    if (!remote.data) return []
    const ordered = sortConvocatoriasDesc(remote.data.convocatorias)
    const map = new Map<string, { facKey: string; facName: string; rows: Row[] }>()
    for (const conv of ordered) {
      if (facultyFilter && String(conv.id_facultad ?? '') !== facultyFilter) continue
      if (processFilter && String(Boolean(conv.tipo_proceso)) !== processFilter) continue
      if (statusFilter && String(conv.estado ?? '') !== statusFilter) continue
      const fac = facById.get(Number(conv.id_facultad))
      const facName = fac?.nombre ? String(fac.nombre) : `Facultad #${String(conv.id_facultad ?? '—')}`
      const facKey = String(conv.id_facultad ?? facName)
      const table = tableById.get(Number(conv.id_tabla_calificacion))
      const hay = normalizeSearch(`${String(conv.num_resolucion ?? '')} ${String(table?.resolucion ?? '')}`)
      if (q && !hay.includes(q)) continue
      const existing = map.get(facKey)
      if (existing) existing.rows.push(conv)
      else map.set(facKey, { facKey, facName, rows: [conv] })
    }
    return [...map.values()]
  }, [remote.data, facById, tableById, q, facultyFilter, processFilter, statusFilter])

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>Convocatorias</h2>
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar convocatorias" title="Recargar convocatorias" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <RemoteStatus {...remote} />
      <FormFeedback message={message} />
      {remote.data && (
        <>
          {writable && (
            <div className="ui-inline">
              <Button onClick={() => { setMessage(''); setEditor('new') }}>+ Añadir convocatoria</Button>
            </div>
          )}
          <div className="grid items-start gap-4 md:grid-cols-3">
            <Select label="Facultad" value={facultyFilter} onChange={e => setFacultyFilter(e.target.value)}>
              <option value="">Todas las facultades</option>
              {(remote.data.choices.facultades ?? []).map(f => (
                <option key={f.id} value={String(f.id)}>{String(f.nombre ?? `Facultad #${f.id}`)}</option>
              ))}
            </Select>
            <Select label="Proceso" value={processFilter} onChange={e => setProcessFilter(e.target.value)}>
              <option value="">Todos los procesos</option>
              <option value="false">Ratificación</option>
              <option value="true">Promoción</option>
            </Select>
            <Select label="Estado" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">Todos los estados</option>
              <option value="0">Abierta</option>
              <option value="1">Cerrada</option>
              <option value="2">Anulada</option>
            </Select>
          </div>
          <Input label="Buscar por resolución" type="search" value={query} onChange={e => setQuery(e.target.value)} />
          {!groups.length && <EmptyState title="No hay convocatorias para mostrar">Registra una convocatoria o ajusta la búsqueda.</EmptyState>}
          {groups.map(({ facKey, facName, rows }) => {
            const isOpen = q ? true : !collapsed[facKey]
            return (
              <details
                key={facKey}
                open={isOpen}
                onToggle={e => {
                  const nextOpen = (e.currentTarget as HTMLDetailsElement).open
                  setCollapsed(prev => ({ ...prev, [facKey]: !nextOpen }))
                }}
                className="remote-record ui-stack"
              >
                <summary className="panel-header-row">
                  <span className="ui-inline">
                    <span className="group-caret" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                    <strong>{facName}</strong>
                  </span>
                  <Badge tone={rows.length ? 'info' : 'neutral'}>
                    {rows.length} {rows.length === 1 ? 'convocatoria' : 'convocatorias'}
                  </Badge>
                </summary>
                <TableContainer label={`Convocatorias de ${facName}`}>
                  <table className="data-table data-table--left">
                    <thead>
                      <tr>
                        <th scope="col">Resolución</th>
                        <th scope="col">Proceso</th>
                        <th scope="col">Apertura</th>
                        <th scope="col">Cierre</th>
                        <th scope="col">Estado</th>
                        {writable && <th scope="col" className="table-col-actions">Acciones</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(c => {
                        const status = statusLabel('convocatorias', c) ?? 'Sin estado'
                        const tone = String(c.estado) === '0' ? 'success' : String(c.estado) === '1' ? 'neutral' : 'danger'
                        return (
                          <tr key={c.id}>
                            <td>{c.num_resolucion ? String(c.num_resolucion) : `Convocatoria #${c.id}`}</td>
                            <td>{c.tipo_proceso ? 'Promoción' : 'Ratificación'}</td>
                            <td>{c.fecha_apertura ? formatDate(String(c.fecha_apertura)) : 'Sin fecha'}</td>
                            <td>{c.fecha_cierre ? formatDate(String(c.fecha_cierre)) : 'Vigente'}</td>
                            <td><Badge tone={tone}>{status}</Badge></td>
                            {writable && (
                              <td className="table-col-actions">
                                <Button variant="secondary" onClick={() => { setMessage(''); setEditor(c) }}>
                                  Editar
                                </Button>
                              </td>
                            )}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </TableContainer>
              </details>
            )
          })}
        </>
      )}
      {editor && remote.data && (
        <Editor
          api={api}
          resource="convocatorias"
          row={editor === 'new' ? undefined : editor}
          choices={remote.data.choices}
          close={() => setEditor(null)}
          saved={() => {
            setEditor(null)
            setMessage('Convocatoria guardada.')
            api.invalidate()
            remote.reload()
          }}
        />
      )}
    </Panel>
  )
}

function CommissionsByConvocationPanel({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(async () => {
    const [comisiones, convocatorias, departamentos, facultades] = await Promise.all([
      api.all('comisiones'),
      api.all('convocatorias').catch(() => []),
      api.all('departamentos').catch(() => []),
      api.all('facultades').catch(() => []),
    ])
    return {
      comisiones,
      convocatorias,
      choices: { comisiones, convocatorias, departamentos, facultades },
    }
  }, [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [org, setOrg] = useState<OrgSelection>(emptyOrgSelection)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [editor, setEditor] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const deptById = useMemo(
    () => new Map((remote.data?.choices.departamentos ?? []).map(d => [Number(d.id), d])),
    [remote.data?.choices.departamentos],
  )
  const facById = useMemo(
    () => new Map((remote.data?.choices.facultades ?? []).map(f => [Number(f.id), f])),
    [remote.data?.choices.facultades],
  )

  const normalizeSearch = (value: string) =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
  const q = normalizeSearch(query.trim())
  const groups = useMemo(() => {
    if (!remote.data) return []
    const orderedConvocatorias = sortConvocatoriasDesc(remote.data.convocatorias)
      .filter(conv => matchesOrg(org, { facultad: String(conv.id_facultad ?? ''), departamento: '' }))
    return orderedConvocatorias
      .map(conv => {
        const fac = facById.get(Number(conv.id_facultad))
        const facText = fac ? formatFacultyShortName(fac.nombre) : ''
        const baseTitle = conv.num_resolucion ? `Convocatoria ${String(conv.num_resolucion)}` : `Convocatoria #${conv.id}`
        const procText = conv.tipo_proceso ? 'Promoción' : 'Ratificación'
        const statusText = statusLabel('convocatorias', conv)
        const label = `${baseTitle}${facText ? ` · ${facText}` : ''} · ${procText}${statusText ? ` (${statusText})` : ''}`
        const matchesTitle = !q || normalizeSearch(`${baseTitle} ${procText} ${statusText}`).includes(q)
        const commissions = remote.data!.comisiones.filter(c => {
          if (Number(c.id_convocatoria) !== Number(conv.id)) return false
          const dept = deptById.get(Number(c.id_departamento))
          return matchesOrg(org, { facultad: String(dept?.id_facultad ?? conv.id_facultad ?? ''), departamento: String(dept?.id ?? '') })
        })
        return { conv, label, commissions, matchesTitle }
      })
      .filter(g => g.matchesTitle)
  }, [remote.data, q, deptById, facById, org])

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>Comisiones evaluadoras</h2>
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar comisiones" title="Recargar comisiones" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <RemoteStatus {...remote} />
      <FormFeedback message={message} />
      {remote.data && (
        <>
          {writable && (
            <div className="ui-inline">
              <Button onClick={() => { setMessage(''); setEditor('new') }}>+ Añadir comisión</Button>
            </div>
          )}
          <OrgFilters
            facultades={remote.data.choices.facultades ?? []}
            departamentos={remote.data.choices.departamentos ?? []}
            value={org}
            onChange={setOrg}
          />
          <Input label="Buscar por convocatoria" type="search" value={query} onChange={e => setQuery(e.target.value)} />
          {!groups.length && <EmptyState title="No hay convocatorias para mostrar">Registra una convocatoria o ajusta los filtros.</EmptyState>}
          {groups.map(({ conv, label, commissions }) => {
            const key = String(conv.id)
            const isOpen = q ? true : !collapsed[key]
            return (
              <details
                key={conv.id}
                open={isOpen}
                onToggle={e => {
                  const nextOpen = (e.currentTarget as HTMLDetailsElement).open
                  setCollapsed(prev => ({ ...prev, [key]: !nextOpen }))
                }}
                className="remote-record ui-stack"
              >
                <summary className="panel-header-row">
                  <span className="ui-inline">
                    <span className="group-caret" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                    <strong>{label}</strong>
                  </span>
                  <Badge tone={commissions.length ? 'info' : 'neutral'}>
                    {commissions.length} {commissions.length === 1 ? 'comisión' : 'comisiones'}
                  </Badge>
                </summary>
                {commissions.length ? (
                  <TableContainer label={`Comisiones de ${label}`}>
                    <table className="data-table data-table--left">
                      <thead>
                        <tr>
                          <th scope="col">Departamento</th>
                          <th scope="col">Instalación</th>
                          {writable && <th scope="col" className="table-col-actions">Acciones</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {commissions.map(c => {
                          const dept = deptById.get(Number(c.id_departamento))
                          const deptName = dept ? `${dept.abreviatura ? `${String(dept.abreviatura)} · ` : ''}${String(dept.nombre)}` : `Departamento #${c.id_departamento}`
                          return (
                            <tr key={c.id}>
                              <td>{deptName}</td>
                              <td>{c.fecha_instalacion ? shortDate(String(c.fecha_instalacion)) : 'Sin fecha'}</td>
                              {writable && (
                                <td className="table-col-actions">
                                  <Button
                                    variant="ghost"
                                    className="icon-button"
                                    aria-label={`Editar comisión de ${deptName}`}
                                    title="Editar comisión"
                                    onClick={() => { setMessage(''); setEditor(c) }}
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
                  <p className="ui-muted">Sin comisiones registradas en esta convocatoria.</p>
                )}
              </details>
            )
          })}
        </>
      )}
      {editor && remote.data && (
        <Editor
          api={api}
          resource="comisiones"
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

function CommissionMembersPanel({ api, writable }: { api: Api; writable: boolean }) {
  const load = useCallback(async () => {
    const [comisiones, miembros, departamentos, convocatorias, facultades, usuarios, postulaciones, legajos] = await Promise.all([
      api.all('comisiones'),
      api.all('miembros-comision'),
      api.all('departamentos').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.all('facultades').catch(() => []),
      api.usuarios().catch(() => []),
      api.all('postulaciones').catch(() => []),
      api.all('legajos').catch(() => []),
    ])
    return {
      comisiones,
      miembros,
      choices: {
        comisiones,
        departamentos,
        convocatorias,
        facultades,
        postulaciones,
        legajos,
        usuarios: usuarios.map(u => ({ ...u } as Row)),
      },
    }
  }, [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [org, setOrg] = useState<OrgSelection>(emptyOrgSelection)
  const [convId, setConvId] = useState('')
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

  const q = query.trim().toLocaleLowerCase()
  const groups = useMemo(() => {
    if (!remote.data) return []
    const commissionLabel = (c: Row) => {
      const dept = deptById.get(Number(c.id_departamento))
      const deptName = dept ? String(dept.abreviatura || dept.nombre || '') : ''
      const conv = convById.get(Number(c.id_convocatoria))
      const base = deptName ? `Comisión de ${deptName}` : `Comisión #${c.id}`
      const dateText = c.fecha_instalacion ? shortDate(String(c.fecha_instalacion)) : ''
      const convText = conv?.num_resolucion ? ` · ${String(conv.num_resolucion)}` : ''
      return `${base}${dateText ? ` (${dateText})` : ''}${convText}`
    }
    const orderedComisiones = sortComisionesDesc(remote.data.comisiones, remote.data.choices.convocatorias)
      .filter(comision => {
        const dept = deptById.get(Number(comision.id_departamento))
        const conv = convById.get(Number(comision.id_convocatoria))
        if (!matchesOrg(org, { facultad: String(dept?.id_facultad ?? conv?.id_facultad ?? ''), departamento: String(dept?.id ?? '') })) return false
        if (convId && String(comision.id_convocatoria) !== convId) return false
        return true
      })
    return orderedComisiones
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
  }, [remote.data, q, deptById, convById, userById, org, convId])

  const convocatoriasFiltradas = useMemo(
    () => sortConvocatoriasDesc(remote.data?.choices.convocatorias ?? [])
      .filter(c => !org.facultad || String(c.id_facultad ?? '') === org.facultad),
    [remote.data?.choices.convocatorias, org.facultad],
  )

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
          <OrgFilters
            facultades={remote.data.choices.facultades ?? []}
            departamentos={remote.data.choices.departamentos ?? []}
            value={org}
            onChange={next => {
              setOrg(next)
              if (next.facultad !== org.facultad) setConvId('')
            }}
          />
          <Select label="Convocatoria" value={convId} onChange={e => setConvId(e.target.value)}>
            <option value="">Todas las convocatorias</option>
            {convocatoriasFiltradas.map(c => (
              <option key={c.id} value={String(c.id)}>
                {c.num_resolucion ? String(c.num_resolucion) : `Convocatoria #${c.id}`} · {c.tipo_proceso ? 'Promoción' : 'Ratificación'}
              </option>
            ))}
          </Select>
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
  return <Panel className="ui-stack"><div className="panel-header-row"><h2>Mi legajo</h2><ActionLink href={href('presentacion')}>Presentar a convocatoria</ActionLink></div><RemoteStatus {...remote} />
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
        <FormFeedback error={error ?? ''} />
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

function ReportsPanel({ api, review }: { api: Api; review: boolean }) {
  const load = useCallback(async () => {
    const [informes, evaluaciones, asignaciones, postulaciones, convocatorias, comisiones, departamentos, facultades, legajos, docentes] = await Promise.all([
      api.all('informes'),
      api.all('evaluaciones').catch(() => []),
      api.all('asignaciones-comision').catch(() => []),
      api.all('postulaciones').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.all('comisiones').catch(() => []),
      api.all('departamentos').catch(() => []),
      api.all('facultades').catch(() => []),
      api.all('legajos').catch(() => []),
      api.all('docentes').catch(() => []),
    ])
    return { informes, evaluaciones, asignaciones, postulaciones, convocatorias, comisiones, departamentos, facultades, legajos, docentes }
  }, [api])
  const remote = useApiRemote(api, load)
  const [query, setQuery] = useState('')
  const [org, setOrg] = useState<OrgSelection>(emptyOrgSelection)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [message, setMessage] = useState('')

  const normalize = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
  const q = normalize(query.trim())

  const items = useMemo(() => {
    if (!remote.data) return []
    const { informes, evaluaciones, asignaciones, postulaciones, convocatorias, comisiones, departamentos, facultades, legajos, docentes } = remote.data
    const evalById = new Map(evaluaciones.map(e => [Number(e.id), e]))
    const asigById = new Map(asignaciones.map(a => [Number(a.id), a]))
    const postById = new Map(postulaciones.map(p => [Number(p.id), p]))
    const convById = new Map(convocatorias.map(c => [Number(c.id), c]))
    const comById = new Map(comisiones.map(c => [Number(c.id), c]))
    const deptById = new Map(departamentos.map(d => [Number(d.id), d]))
    const facById = new Map(facultades.map(f => [Number(f.id), f]))
    const legajoById = new Map(legajos.map(l => [Number(l.id), l]))
    const docById = new Map(docentes.map(d => [Number(d.id), d]))

    const asObj = (v: unknown): JsonObject | null =>
      v && typeof v === 'object' && !Array.isArray(v) ? (v as JsonObject) : null

    const ordered = [...informes].sort((a, b) => {
      const tA = a.fecha_emision ? new Date(String(a.fecha_emision)).getTime() : 0
      const tB = b.fecha_emision ? new Date(String(b.fecha_emision)).getTime() : 0
      if (tB !== tA) return tB - tA
      return Number(b.id) - Number(a.id)
    })

    return ordered
      .map(row => {
        const evalRow = evalById.get(Number(row.id_evaluacion_legajo))
        const asig = evalRow ? asigById.get(Number(evalRow.id_comision_asignada)) : undefined
        const post = asig ? postById.get(Number(asig.id_postulacion)) : undefined
        const com = asig ? comById.get(Number(asig.id_comision)) : undefined
        const conv = post ? convById.get(Number(post.id_convocatoria)) : com ? convById.get(Number(com.id_convocatoria)) : undefined
        const legajo = post ? legajoById.get(Number(post.id_legajo)) : undefined
        const doc = legajo ? docById.get(Number(legajo.id_docente)) : undefined
        const dept = deptById.get(Number(com?.id_departamento ?? doc?.id_departamento))
        const fac = facById.get(Number(dept?.id_facultad ?? conv?.id_facultad))

        const contenido = asObj(row.contenido)
        const evalJson = asObj(contenido?.evaluacion)
        const resJson = asObj(contenido?.resultado)
        const rubrosRaw = resJson?.rubros ?? evalRow?.puntaje_por_rubro
        const rubros = Array.isArray(rubrosRaw)
          ? rubrosRaw.map(asObj).filter((x): x is JsonObject => x !== null)
          : []
        const total = resJson?.puntajeTotal ?? evalJson?.puntajetotal ?? evalRow?.puntaje_total
        const cumple = resJson?.cumpleMinimo ?? evalJson?.cumpleminimo ?? evalRow?.cumple_minimo
        const recomendacion = contenido?.recomendacion ?? evalJson?.recomendacion ?? evalRow?.recomendacion
        const observaciones = contenido?.observaciones
        const teacherName = doc ? `${String(doc.nombres)} ${String(doc.apellidos)}` : `Evaluación #${String(row.id_evaluacion_legajo)}`
        const convText = conv?.num_resolucion ? String(conv.num_resolucion) : conv ? `Convocatoria #${conv.id}` : 'Sin convocatoria'
        const procText = post
          ? (post.categoria_solicitada ? `Promoción (${String(post.categoria_solicitada)})` : 'Ratificación')
          : (conv?.tipo_proceso ? 'Promoción' : conv ? 'Ratificación' : 'Sin registrar')
        const facName = fac?.nombre ? String(fac.nombre) : 'Sin facultad'
        const deptName = dept
          ? (dept.abreviatura ? `${String(dept.abreviatura)} · ${String(dept.nombre)}` : String(dept.nombre))
          : 'Sin departamento académico'
        const orgText = [facName, deptName].join(' — ')

        return {
          row,
          teacherName,
          dni: doc?.dni ? String(doc.dni) : '',
          convText,
          procText,
          facId: fac ? String(fac.id) : '',
          deptId: dept ? String(dept.id) : '',
          facName,
          deptName,
          orgText,
          total,
          cumple,
          recomendacion: recomendacion ? String(recomendacion) : '',
          observaciones: observaciones ? String(observaciones) : '',
          rubros,
        }
      })
      .filter(item => {
        if (!matchesOrg(org, { facultad: item.facId, departamento: item.deptId })) return false
        if (!q) return true
        const hay = normalize(`${item.dni} ${item.convText}`)
        return hay.includes(q)
      })
  }, [remote.data, q, org])

  const grouped = useMemo(() => {
    type ReportItem = (typeof items)[number]
    const facMap = new Map<string, Map<string, Map<string, ReportItem[]>>>()
    for (const item of items) {
      let convMap = facMap.get(item.facName)
      if (!convMap) {
        convMap = new Map()
        facMap.set(item.facName, convMap)
      }
      const convKey = `${item.convText} · ${item.procText}`
      let deptMap = convMap.get(convKey)
      if (!deptMap) {
        deptMap = new Map()
        convMap.set(convKey, deptMap)
      }
      const list = deptMap.get(item.deptName) ?? []
      list.push(item)
      deptMap.set(item.deptName, list)
    }
    return [...facMap.entries()].map(([facName, convMap]) => ({
      facName,
      convocatorias: [...convMap.entries()].map(([convLabel, deptMap]) => ({
        convLabel,
        departamentos: [...deptMap.entries()].map(([deptName, reports]) => ({
          deptName,
          reports,
        })),
      })),
    }))
  }, [items])

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>Informes de evaluación</h2>
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar informes" title="Recargar informes" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <RemoteStatus {...remote} />
      <FormFeedback message={message} />
      {remote.data && (
        <>
          <OrgFilters
            facultades={remote.data.facultades}
            departamentos={remote.data.departamentos}
            value={org}
            onChange={setOrg}
          />
          <Input label="Buscar por DNI o convocatoria" type="search" value={query} onChange={e => setQuery(e.target.value)} />
          {!items.length && <EmptyState title="No hay informes">Los informes emitidos aparecerán aquí cuando se concluya una evaluación.</EmptyState>}
          {grouped.map(({ facName, convocatorias }) => {
            const facTotal = convocatorias.reduce((acc, c) => acc + c.departamentos.reduce((dAcc, d) => dAcc + d.reports.length, 0), 0)
            const facOpen = q ? true : !collapsed[`rf-${facName}`]
            return (
              <details
                key={facName}
                open={facOpen}
                onToggle={e => {
                  const nextOpen = (e.currentTarget as HTMLDetailsElement).open
                  setCollapsed(prev => ({ ...prev, [`rf-${facName}`]: !nextOpen }))
                }}
                className="remote-record ui-stack"
              >
                <summary className="panel-header-row">
                  <span className="ui-inline">
                    <span className="group-caret" aria-hidden="true">{facOpen ? '▾' : '▸'}</span>
                    <strong>{facName}</strong>
                  </span>
                  <Badge tone="info">{facTotal} {facTotal === 1 ? 'informe' : 'informes'}</Badge>
                </summary>
                <div className="ui-stack group-level-dept">
                  {convocatorias.map(({ convLabel, departamentos }) => {
                    const convTotal = departamentos.reduce((acc, d) => acc + d.reports.length, 0)
                    const convKey = `rc-${facName}-${convLabel}`
                    const convOpen = q ? true : !collapsed[convKey]
                    return (
                      <details
                        key={convLabel}
                        open={convOpen}
                        onToggle={e => {
                          const nextOpen = (e.currentTarget as HTMLDetailsElement).open
                          setCollapsed(prev => ({ ...prev, [convKey]: !nextOpen }))
                        }}
                        className="remote-record ui-stack"
                      >
                        <summary className="panel-header-row">
                          <span className="ui-inline">
                            <span className="group-caret" aria-hidden="true">{convOpen ? '▾' : '▸'}</span>
                            <strong className="group-muted-title">{convLabel}</strong>
                          </span>
                          <Badge tone="neutral">{convTotal} {convTotal === 1 ? 'informe' : 'informes'}</Badge>
                        </summary>
                        <div className="ui-stack">
                          {departamentos.map(({ deptName, reports }) => {
                            const deptKey = `rd-${facName}-${convLabel}-${deptName}`
                            const deptOpen = q ? true : !collapsed[deptKey]
                            return (
                              <details
                                key={deptName}
                                open={deptOpen}
                                onToggle={e => {
                                  const nextOpen = (e.currentTarget as HTMLDetailsElement).open
                                  setCollapsed(prev => ({ ...prev, [deptKey]: !nextOpen }))
                                }}
                                className="remote-record ui-stack group-level-conv"
                              >
                                <summary className="panel-header-row">
                                  <span className="ui-inline">
                                    <span className="group-caret" aria-hidden="true">{deptOpen ? '▾' : '▸'}</span>
                                    <span>{deptName}</span>
                                  </span>
                                  <Badge tone="neutral">{reports.length} {reports.length === 1 ? 'docente' : 'docentes'}</Badge>
                                </summary>
                                <div className="ui-stack group-level-dept">
                                  {reports.map(({ row, teacherName, convText, procText, orgText, total, cumple, recomendacion, observaciones, rubros }) => {
                                    const totalNum = total != null ? Number(total) : null
                                    const totalText = totalNum != null && Number.isFinite(totalNum) ? `${totalNum.toFixed(3)} / 100` : 'Sin registrar'
                                    return (
                                      <article key={row.id} className="remote-record ui-stack">
                                        <div className="panel-header-row">
                                          <h3>{teacherName} · Informe N.° {String(row.numero ?? row.id)} (v{String(row.version ?? 1)})</h3>
                                          <div className="ui-inline">
                                            <Badge tone="info">Total: {totalText}</Badge>
                                            {cumple != null && (
                                              <Badge tone={cumple ? 'success' : 'warning'}>
                                                {cumple ? 'Cumple mínimo' : 'No alcanza mínimo'}
                                              </Badge>
                                            )}
                                            <Badge tone={row.estado_publicacion ? 'success' : 'neutral'}>
                                              {row.estado_publicacion ? 'Publicado' : 'Pendiente de publicar'}
                                            </Badge>
                                          </div>
                                        </div>
                                        <details className="report-detail-toggle">
                                          <summary>Detalle del informe y desglose por rubros</summary>
                                          <div className="ui-stack">
                                            <dl className="remote-details">
                                              <div><dt>Convocatoria</dt><dd>{convText}</dd></div>
                                              <div><dt>Tipo de proceso</dt><dd>{procText}</dd></div>
                                              <div><dt>Facultad / Departamento</dt><dd>{orgText}</dd></div>
                                              <div><dt>Puntaje total</dt><dd><strong>{totalText}</strong></dd></div>
                                              <div><dt>Cumple mínimo</dt><dd>{cumple == null ? 'Sin registrar' : cumple ? 'Sí' : 'No'}</dd></div>
                                              <div><dt>Emisión</dt><dd>{row.fecha_emision ? formatDate(String(row.fecha_emision)) : 'Sin registrar'}</dd></div>
                                              <div><dt>Publicación</dt><dd>{row.fecha_publicacion ? formatDate(String(row.fecha_publicacion)) : 'Sin publicar'}</dd></div>
                                              {recomendacion && <div><dt>Recomendación</dt><dd>{recomendacion}</dd></div>}
                                              {observaciones && <div><dt>Observaciones</dt><dd>{observaciones}</dd></div>}
                                            </dl>
                                            <RubrosTable rubros={rubros} total={total} />
                                          </div>
                                        </details>
                                        {review && !row.estado_publicacion && (
                                          <div className="ui-inline">
                                            <Action
                                              label="Publicar informe"
                                              run={() => api.publicar(Number(row.id))}
                                              done={() => {
                                                setMessage('Informe publicado correctamente.')
                                                api.invalidate()
                                                remote.reload()
                                              }}
                                            />
                                          </div>
                                        )}
                                      </article>
                                    )
                                  })}
                                </div>
                              </details>
                            )
                          })}
                        </div>
                      </details>
                    )
                  })}
                </div>
              </details>
            )
          })}
        </>
      )}
    </Panel>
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


function TeacherConvocatoriasView({ api, writable }: { api: Api; writable: boolean }) {
  const [tab, setTab] = useState<'postulaciones' | 'catalogo'>('postulaciones')
  const load = useCallback(async () => {
    const [postulaciones, convocatorias, legajos, docentes, departamentos, presentaciones, validaciones, observaciones] = await Promise.all([
      api.all('postulaciones'),
      api.all('convocatorias').catch(() => []),
      api.all('legajos').catch(() => []),
      api.all('docentes').catch(() => []),
      api.all('departamentos').catch(() => []),
      api.all('presentaciones').catch(() => []),
      api.all('validaciones').catch(() => []),
      api.all('observaciones').catch(() => []),
    ])
    return { postulaciones, convocatorias, legajos, docentes, departamentos, presentaciones, validaciones, observaciones }
  }, [api])
  const remote = useApiRemote(api, load)
  const [editor, setEditor] = useState<Row | 'new' | null>(null)
  const [message, setMessage] = useState('')

  const pendingByPost = useMemo(() => {
    const counts = new Map<number, number>()
    if (!remote.data) return counts
    const presById = new Map(remote.data.presentaciones.map(p => [Number(p.id), p]))
    const valById = new Map(remote.data.validaciones.map(v => [Number(v.id), v]))
    for (const obs of remote.data.observaciones) {
      if (obs.estado) continue
      const val = valById.get(Number(obs.id_validacion))
      const pres = val ? presById.get(Number(val.id_presentacion_m)) : undefined
      if (!pres) continue
      const pid = Number(pres.id_postulacion)
      counts.set(pid, (counts.get(pid) ?? 0) + 1)
    }
    return counts
  }, [remote.data])

  const convById = useMemo(
    () => new Map((remote.data?.convocatorias ?? []).map(c => [Number(c.id), c])),
    [remote.data?.convocatorias],
  )

  return (
    <div className="ui-stack">
      <nav className="task-tabs" aria-label="Convocatorias y catálogo">
        <button type="button" aria-current={tab === 'postulaciones' ? 'page' : undefined} onClick={() => setTab('postulaciones')}>
          Postulaciones
        </button>
        <button type="button" aria-current={tab === 'catalogo' ? 'page' : undefined} onClick={() => setTab('catalogo')}>
          Catálogo de calificación
        </button>
      </nav>
      {tab === 'catalogo' ? (
        <Catalog api={api} />
      ) : (
        <Panel className="ui-stack">
          <div className="panel-header-row">
            <h2>Postulaciones</h2>
            <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar postulaciones" title="Recargar postulaciones" onClick={remote.reload}>
              <span aria-hidden="true">↻</span>
            </Button>
          </div>
          <RemoteStatus {...remote} />
          <FormFeedback message={message} />
          {remote.data && (
            <>
              {writable && (
                <div className="ui-inline">
                  <Button onClick={() => { setMessage(''); setEditor('new') }}>+ Añadir postulación</Button>
                </div>
              )}
              {!remote.data.postulaciones.length && (
                <EmptyState title="No hay postulaciones">Presenta tu legajo a una convocatoria abierta para iniciar el seguimiento.</EmptyState>
              )}
              {[...remote.data.postulaciones].sort((a, b) => Number(b.id) - Number(a.id)).map(row => {
                const conv = convById.get(Number(row.id_convocatoria))
                const pending = pendingByPost.get(Number(row.id)) ?? 0
                const convTitle = conv?.num_resolucion ? String(conv.num_resolucion) : `Convocatoria #${row.id_convocatoria}`
                const procText = row.categoria_solicitada ? `Promoción (${String(row.categoria_solicitada)})` : 'Ratificación'
                return (
                  <article key={row.id} className="remote-record ui-stack">
                    <div className="panel-header-row">
                      <div className="ui-stack">
                        <h3>{convTitle} · {procText}</h3>
                        {row.fecha_hora != null && (
                          <p className="ui-muted">{formatDate(String(row.fecha_hora))}</p>
                        )}
                      </div>
                      <div className="ui-inline">
                        {pending > 0 && (
                          <Badge tone="warning">
                            {pending} {pending === 1 ? 'observación pendiente' : 'observaciones pendientes'}
                          </Badge>
                        )}
                        <ActionLink variant="primary" href={`${href('estado')}?postulacion=${row.id}`}>
                          Seguimiento
                        </ActionLink>
                      </div>
                    </div>
                  </article>
                )
              })}
            </>
          )}
          {editor && remote.data && (
            <Editor
              api={api}
              resource="postulaciones"
              row={editor === 'new' ? undefined : editor}
              choices={{
                convocatorias: remote.data.convocatorias,
                legajos: remote.data.legajos,
                docentes: remote.data.docentes,
                departamentos: remote.data.departamentos,
              }}
              close={() => setEditor(null)}
              saved={() => {
                setEditor(null)
                setMessage('Postulación registrada.')
                api.invalidate()
                remote.reload()
              }}
            />
          )}
        </Panel>
      )}
    </div>
  )
}

function TeacherSeguimientoView({ api, teacher, writable }: { api: Api; teacher: boolean; writable: boolean }) {
  const postulacionId = readRouteParam('postulacion')
  const postIdNum = postulacionId ? Number(postulacionId) : null
  const [tab, setTab] = useState<'presentaciones' | 'observaciones'>('presentaciones')

  const loadMeta = useCallback(async () => {
    const [postulaciones, convocatorias, presentaciones] = await Promise.all([
      api.all('postulaciones').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.all('presentaciones').catch(() => []),
    ])
    return { postulaciones, convocatorias, presentaciones }
  }, [api])
  const meta = useApiRemote(api, loadMeta)

  const selectedPost = postIdNum != null ? meta.data?.postulaciones.find(p => Number(p.id) === postIdNum) : undefined
  const selectedConv = selectedPost ? meta.data?.convocatorias.find(c => Number(c.id) === Number(selectedPost.id_convocatoria)) : undefined

  return (
    <div className="ui-stack">
      <Panel className="panel-header-row">
        <div className="ui-stack">
          {selectedPost ? (
            <>
              <h2>
                {selectedConv?.num_resolucion ? String(selectedConv.num_resolucion) : `Convocatoria #${selectedPost.id_convocatoria}`}
                {' · '}
                {selectedPost.categoria_solicitada ? `Promoción (${String(selectedPost.categoria_solicitada)})` : 'Ratificación'}
              </h2>
              {selectedPost.fecha_hora != null && (
                <p className="ui-muted">{formatDate(String(selectedPost.fecha_hora))}</p>
              )}
            </>
          ) : (
            <h2>Seguimiento de postulación</h2>
          )}
        </div>
        <ActionLink href={href('presentacion')}>← Volver a Convocatorias</ActionLink>
      </Panel>
      <nav className="task-tabs" aria-label="Seguimiento del legajo">
        <button type="button" aria-current={tab === 'presentaciones' ? 'page' : undefined} onClick={() => setTab('presentaciones')}>
          Méritos presentados
        </button>
        <button type="button" aria-current={tab === 'observaciones' ? 'page' : undefined} onClick={() => setTab('observaciones')}>
          Observaciones y subsanaciones
        </button>
      </nav>
      {tab === 'presentaciones' && (
        <TeacherPresentacionesPanel api={api} postulacionId={postIdNum} writable={writable} />
      )}
      {tab === 'observaciones' && (
        <ObservacionesSubsanacionesPanel api={api} postulacionId={postIdNum} teacher={teacher} />
      )}
    </div>
  )
}

type RubricGrouped<T> = {
  key: string
  label: string
  subrubros: {
    key: string
    label: string
    directRows: T[]
    itemGroups: { key: string; label: string; rows: T[] }[]
  }[]
}

function classificationPathFor(
  pres: Row | undefined,
  maps: { rubroById: Map<number, Row>; subrubroById: Map<number, Row>; itemById: Map<number, Row> },
): string {
  const item = pres?.id_item != null ? maps.itemById.get(Number(pres.id_item)) : undefined
  const effSubId = pres?.id_sub_rubro != null ? Number(pres.id_sub_rubro) : item ? Number(item.id_sub_rubro) : undefined
  const sub = effSubId !== undefined ? maps.subrubroById.get(effSubId) : undefined
  const rubro = sub ? maps.rubroById.get(Number(sub.id_rubro)) : undefined
  return [
    rubro ? `${String(rubro.numero)}. ${String(rubro.denominacion)}` : '',
    sub ? String(sub.descripcion) : '',
    item ? String(item.descripcion) : '',
  ].filter(Boolean).join(' › ')
}

function groupRowsByRubricHierarchy<T>(
  list: T[],
  getPresentation: (row: T) => Row | undefined,
  maps: { rubroById: Map<number, Row>; subrubroById: Map<number, Row>; itemById: Map<number, Row> },
): RubricGrouped<T>[] {
  const { rubroById, subrubroById, itemById } = maps
  type ItemBucket = { key: string; id: number; label: string; rows: T[] }
  type SubBucket = { key: string; orden: number; label: string; directRows: T[]; itemMap: Map<string, ItemBucket> }
  type RubroBucket = { key: string; numero: number; label: string; subMap: Map<string, SubBucket> }
  const rubroMap = new Map<string, RubroBucket>()

  for (const row of list) {
    const pres = getPresentation(row)
    const item = pres?.id_item != null ? itemById.get(Number(pres.id_item)) : undefined
    const effSubId = pres?.id_sub_rubro != null ? Number(pres.id_sub_rubro) : item ? Number(item.id_sub_rubro) : undefined
    const sub = effSubId !== undefined ? subrubroById.get(effSubId) : undefined
    const rubro = sub ? rubroById.get(Number(sub.id_rubro)) : undefined

    const rKey = rubro ? String(rubro.id) : 'sin-rubro'
    const rLabel = rubro ? `${String(rubro.numero)}. ${String(rubro.denominacion)}` : 'Sin rubro'
    if (!rubroMap.has(rKey)) rubroMap.set(rKey, { key: rKey, numero: rubro ? Number(rubro.numero) : 999, label: rLabel, subMap: new Map() })
    const rBucket = rubroMap.get(rKey)!

    const sKey = sub ? String(sub.id) : 'sin-subrubro'
    const sLabel = sub ? String(sub.descripcion) : 'Sin subrubro'
    if (!rBucket.subMap.has(sKey)) rBucket.subMap.set(sKey, { key: sKey, orden: sub ? Number(sub.orden ?? 999) : 999, label: sLabel, directRows: [], itemMap: new Map() })
    const sBucket = rBucket.subMap.get(sKey)!

    if (item) {
      const iKey = String(item.id)
      if (!sBucket.itemMap.has(iKey)) sBucket.itemMap.set(iKey, { key: iKey, id: Number(item.id), label: String(item.descripcion), rows: [] })
      sBucket.itemMap.get(iKey)!.rows.push(row)
    } else {
      sBucket.directRows.push(row)
    }
  }

  return [...rubroMap.values()]
    .sort((a, b) => a.numero - b.numero)
    .map(r => ({
      key: r.key,
      label: r.label,
      subrubros: [...r.subMap.values()]
        .sort((a, b) => a.orden - b.orden)
        .map(s => ({
          key: s.key,
          label: s.label,
          directRows: s.directRows,
          itemGroups: [...s.itemMap.values()]
            .sort((a, b) => a.id - b.id)
            .map(i => ({ key: i.key, label: i.label, rows: i.rows })),
        })),
    }))
}

function RubricGroupList<T>({
  groups,
  renderCard,
  emptyTitle,
  emptyBody,
}: {
  groups: RubricGrouped<T>[]
  renderCard: (row: T) => React.ReactNode
  emptyTitle: string
  emptyBody: string
}) {
  if (!groups.length) return <EmptyState title={emptyTitle}>{emptyBody}</EmptyState>
  return (
    <>
      {groups.map(rubroGroup => (
        <details key={rubroGroup.key} open className="remote-record ui-stack">
          <summary className="panel-header-row">
            <strong>{rubroGroup.label}</strong>
            <Badge tone="info">
              {rubroGroup.subrubros.reduce((acc, s) => acc + s.directRows.length + s.itemGroups.reduce((a, i) => a + i.rows.length, 0), 0)}
            </Badge>
          </summary>
          <div className="ui-stack group-level-dept">
            {rubroGroup.subrubros.map(subGroup => (
              <details key={subGroup.key} open className="remote-record ui-stack">
                <summary className="panel-header-row">
                  <strong className="rubric-subrubro-label">{subGroup.label}</strong>
                </summary>
                <div className="ui-stack group-level-dept">
                  {subGroup.directRows.map(renderCard)}
                  {subGroup.itemGroups.map(itemGroup => (
                    <details key={itemGroup.key} open className="remote-record ui-stack">
                      <summary className="panel-header-row">
                        <strong>{itemGroup.label}</strong>
                        <Badge tone="neutral">{itemGroup.rows.length}</Badge>
                      </summary>
                      <div className="ui-stack group-level-dept">
                        {itemGroup.rows.map(renderCard)}
                      </div>
                    </details>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </details>
      ))}
    </>
  )
}

function TeacherPresentacionesPanel({ api, postulacionId, writable }: { api: Api; postulacionId: number | null; writable: boolean }) {
  const load = useCallback(async () => {
    const [presentaciones, validaciones, postulaciones, convocatorias, meritos, documentos, rubros, subrubros, items] = await Promise.all([
      api.all('presentaciones'),
      api.all('validaciones').catch(() => []),
      api.all('postulaciones').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.all('meritos').catch(() => []),
      api.all('documentos').catch(() => []),
      api.all('rubros').catch(() => []),
      api.all('subrubros').catch(() => []),
      api.all('items').catch(() => []),
    ])
    return { presentaciones, validaciones, postulaciones, convocatorias, meritos, documentos, rubros, subrubros, items }
  }, [api])
  const remote = useApiRemote(api, load)
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState('')

  const valByPresId = useMemo(
    () => new Map((remote.data?.validaciones ?? []).map(v => [Number(v.id_presentacion_m), v])),
    [remote.data?.validaciones],
  )
  const meritById = useMemo(
    () => new Map((remote.data?.meritos ?? []).map(m => [Number(m.id), m])),
    [remote.data?.meritos],
  )
  const docById = useMemo(
    () => new Map((remote.data?.documentos ?? []).map(d => [Number(d.id), d])),
    [remote.data?.documentos],
  )
  const rubroById = useMemo(
    () => new Map((remote.data?.rubros ?? []).map(r => [Number(r.id), r])),
    [remote.data?.rubros],
  )
  const subrubroById = useMemo(
    () => new Map((remote.data?.subrubros ?? []).map(s => [Number(s.id), s])),
    [remote.data?.subrubros],
  )
  const itemById = useMemo(
    () => new Map((remote.data?.items ?? []).map(i => [Number(i.id), i])),
    [remote.data?.items],
  )

  const groupedPresentations = useMemo(() => {
    if (!remote.data) return []
    const visible = remote.data.presentaciones.filter(p => postulacionId == null || Number(p.id_postulacion) === postulacionId)
    return groupRowsByRubricHierarchy(visible, p => p, { rubroById, subrubroById, itemById })
  }, [remote.data, postulacionId, rubroById, subrubroById, itemById])

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>Méritos presentados</h2>
        <div className="ui-inline">
          <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar méritos presentados" title="Recargar méritos presentados" onClick={remote.reload}>
            <span aria-hidden="true">↻</span>
          </Button>
          {remote.data && writable && (
            <Button onClick={() => { setMessage(''); setCreating(true) }}>+ Añadir presentación de mérito</Button>
          )}
        </div>
      </div>
      <RemoteStatus {...remote} />
      <FormFeedback message={message} />
      {remote.data && (
        <div className="ui-stack mt-3">
          <RubricGroupList
            groups={groupedPresentations}
            emptyTitle="No hay méritos presentados"
            emptyBody="Agrega los méritos y versiones de documentos que respaldan tu postulación."
            renderCard={p => {
              const merit = meritById.get(Number(p.id_registro_merito))
              const doc = docById.get(Number(p.id_version_doc))
              const val = valByPresId.get(Number(p.id))
              return (
                <details key={p.id} open className="remote-record ui-stack">
                  <summary className="panel-header-row">
                    <h4>{merit?.descripcion ? String(merit.descripcion) : `Mérito #${p.id_registro_merito}`}</h4>
                    {val ? (
                      <Badge tone={val.decision === true ? 'success' : val.decision === false ? 'danger' : 'neutral'}>
                        {val.decision === true ? 'Conforme' : val.decision === false ? 'No conforme' : 'Pendiente'}
                      </Badge>
                    ) : (
                      <Badge tone="neutral">Sin validar</Badge>
                    )}
                  </summary>
                  <dl className="remote-details">
                    <div><dt>Cantidad declarada</dt><dd>{String(p.cantidad_declarada ?? '1')}</dd></div>
                    <div><dt>Versión del documento</dt><dd>{doc ? `${String(doc.nombre_archivo)} (v${String(doc.numero_version)})` : `#${p.id_version_doc}`}</dd></div>
                    {p.fecha_presentacion != null && (
                      <div><dt>Fecha de presentación</dt><dd>{formatDate(String(p.fecha_presentacion))}</dd></div>
                    )}
                  </dl>
                </details>
              )
            }}
          />
        </div>
      )}
      {creating && remote.data && (
        <PresentationEditor
          api={api}
          choices={{
            presentaciones: remote.data.presentaciones,
            postulaciones: remote.data.postulaciones,
            convocatorias: remote.data.convocatorias,
            meritos: remote.data.meritos,
            documentos: remote.data.documentos,
            rubros: remote.data.rubros,
            subrubros: remote.data.subrubros,
            items: remote.data.items,
          }}
          existingRows={remote.data.presentaciones}
          presetValues={postulacionId != null ? { id_postulacion: String(postulacionId) } : undefined}
          close={() => setCreating(false)}
          saved={() => {
            setCreating(false)
            setMessage('Presentación de mérito registrada.')
            api.invalidate()
            remote.reload()
          }}
        />
      )}
    </Panel>
  )
}

function ObservacionesSubsanacionesPanel({ api, postulacionId, teacher }: { api: Api; postulacionId: number | null; teacher: boolean }) {
  const load = useCallback(async () => {
    const [observaciones, validaciones, presentaciones, meritos, documentos, subsanaciones, rubros, subrubros, items] = await Promise.all([
      api.all('observaciones'),
      api.all('validaciones').catch(() => []),
      api.all('presentaciones').catch(() => []),
      api.all('meritos').catch(() => []),
      api.all('documentos').catch(() => []),
      api.all('subsanaciones').catch(() => []),
      api.all('rubros').catch(() => []),
      api.all('subrubros').catch(() => []),
      api.all('items').catch(() => []),
    ])
    return { observaciones, validaciones, presentaciones, meritos, documentos, subsanaciones, rubros, subrubros, items }
  }, [api])
  const remote = useApiRemote(api, load)
  const [subsanando, setSubsanando] = useState<{ obs: Row; meritId: number | null; clasifLabel: string } | null>(null)
  const [message, setMessage] = useState('')

  const rubroById = useMemo(
    () => new Map((remote.data?.rubros ?? []).map(r => [Number(r.id), r])),
    [remote.data?.rubros],
  )
  const subrubroById = useMemo(
    () => new Map((remote.data?.subrubros ?? []).map(s => [Number(s.id), s])),
    [remote.data?.subrubros],
  )
  const itemById = useMemo(
    () => new Map((remote.data?.items ?? []).map(i => [Number(i.id), i])),
    [remote.data?.items],
  )

  const visibleObservations = useMemo(() => {
    if (!remote.data) return []
    const valById = new Map(remote.data.validaciones.map(v => [Number(v.id), v]))
    const presById = new Map(remote.data.presentaciones.map(p => [Number(p.id), p]))
    const meritById = new Map(remote.data.meritos.map(m => [Number(m.id), m]))
    return remote.data.observaciones
      .map(obs => {
        const val = valById.get(Number(obs.id_validacion))
        const pres = val ? presById.get(Number(val.id_presentacion_m)) : undefined
        const merit = pres ? meritById.get(Number(pres.id_registro_merito)) : undefined
        const subs = remote.data!.subsanaciones.filter(s => Number(s.id_observacion_documental) === Number(obs.id))
        return { obs, pres, merit, subs }
      })
      .filter(item => postulacionId == null || Number(item.pres?.id_postulacion) === postulacionId)
  }, [remote.data, postulacionId])

  const groupedObservations = useMemo(
    () => groupRowsByRubricHierarchy(visibleObservations, item => item.pres, { rubroById, subrubroById, itemById }),
    [visibleObservations, rubroById, subrubroById, itemById],
  )

  const docById = useMemo(
    () => new Map((remote.data?.documentos ?? []).map(d => [Number(d.id), d])),
    [remote.data?.documentos],
  )

  return (
    <Panel className="ui-stack">
      <div className="panel-header-row">
        <h2>Observaciones y subsanaciones</h2>
        <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar observaciones" title="Recargar observaciones" onClick={remote.reload}>
          <span aria-hidden="true">↻</span>
        </Button>
      </div>
      <RemoteStatus {...remote} />
      <FormFeedback message={message} />
      {remote.data && (
        <RubricGroupList
          groups={groupedObservations}
          emptyTitle="No hay observaciones"
          emptyBody="Esta postulación no registra observaciones documentales."
          renderCard={({ obs, pres, merit, subs }) => {
            const clasifLabel = classificationPathFor(pres, { rubroById, subrubroById, itemById })
            return (
              <article key={obs.id} className="remote-record ui-stack">
                <div className="panel-header-row">
                  <h3>{merit ? String(merit.descripcion) : `Observación #${obs.id}`}</h3>
                  <Badge tone={obs.estado ? 'success' : 'warning'}>
                    {obs.estado ? 'Subsanada' : 'Pendiente de subsanar'}
                  </Badge>
                </div>
                <dl className="remote-details">
                  <div><dt>Justificación</dt><dd>{String(obs.justificacion ?? 'Sin detalle')}</dd></div>
                  <div><dt>Fecha límite</dt><dd>{obs.fecha_limite ? formatDate(String(obs.fecha_limite)) : 'Sin fecha límite'}</dd></div>
                </dl>
                {subs.length > 0 && (
                  <div className="ui-stack group-level-dept">
                    {subs.map(s => {
                      const doc = docById.get(Number(s.id_version_documento))
                      return (
                        <div key={s.id} className="remote-record ui-stack">
                          <div className="panel-header-row">
                            <strong>Subsanación #{s.id}</strong>
                            <Badge tone={s.estado_revision ? 'success' : 'neutral'}>
                              {s.estado_revision ? 'Aprobada' : 'Pendiente de revisión'}
                            </Badge>
                          </div>
                          <p>{String(s.descripcion_respuesta ?? '')}</p>
                          {doc && (
                            <p className="ui-muted">
                              Versión {String(doc.numero_version)}: {String(doc.nombre_archivo)}
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
                {teacher && !obs.estado && (
                  <div className="ui-inline">
                    <Button variant="primary" onClick={() => { setMessage(''); setSubsanando({ obs, meritId: merit ? Number(merit.id) : null, clasifLabel }) }}>
                      Subsanar
                    </Button>
                  </div>
                )}
              </article>
            )
          }}
        />
      )}
      {subsanando && remote.data && (
        <SubsanacionModal
          api={api}
          obs={subsanando.obs}
          meritId={subsanando.meritId}
          clasifLabel={subsanando.clasifLabel}
          documentos={remote.data.documentos}
          close={() => setSubsanando(null)}
          saved={() => {
            setSubsanando(null)
            setMessage('Subsanación registrada correctamente.')
            api.invalidate()
            remote.reload()
          }}
        />
      )}
    </Panel>
  )
}

function SubsanacionModal({
  api,
  obs,
  meritId,
  clasifLabel,
  documentos,
  close,
  saved,
}: {
  api: Api
  obs: Row
  meritId: number | null
  clasifLabel?: string
  documentos: Row[]
  close: () => void
  saved: () => void
}) {
  const [respuesta, setRespuesta] = useState('')
  const [versionId, setVersionId] = useState('')
  const [newFileName, setNewFileName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const meritDocs = useMemo(
    () => (meritId != null ? documentos.filter(d => Number(d.id_registro_merito) === meritId) : documentos),
    [documentos, meritId],
  )

  return (
    <Modal title="Registrar subsanación" busy={busy} close={close}>
      <form
        className="ui-stack"
        onSubmit={async e => {
          e.preventDefault()
          if (lock.current) return
          lock.current = true
          setBusy(true)
          setError('')
          try {
            if (!respuesta.trim()) throw new Error('Ingresa una respuesta para la observación.')
            let resolvedVersionId = versionId ? Number(versionId) : null
            if (newFileName) {
              if (meritId == null) throw new Error('No se pudo identificar el mérito para registrar la nueva versión.')
              const nextVersion = meritDocs.reduce((max, d) => Math.max(max, Number(d.numero_version ?? 0)), 0) + 1
              const createdDoc = await api.create('documentos', {
                id_registro_merito: meritId,
                numero_version: nextVersion,
                nombre_archivo: newFileName,
                ruta_archivo: `archivo_merito_${meritId}_v${nextVersion}.pdf`,
              })
              resolvedVersionId = Number(createdDoc.id)
            }
            if (!resolvedVersionId) throw new Error('Selecciona una versión existente o adjunta un nuevo archivo PDF.')
            await api.create('subsanaciones', {
              id_observacion_documental: Number(obs.id),
              id_version_documento: resolvedVersionId,
              descripcion_respuesta: respuesta.trim(),
            })
            saved()
          } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo registrar la subsanación.')
          } finally {
            lock.current = false
            setBusy(false)
          }
        }}
      >
        <fieldset disabled={busy} className="user-form-fields ui-stack">
          {clasifLabel && <Input label="Clasificación" value={clasifLabel} readOnly disabled />}
          <Notice>{String(obs.justificacion ?? '')}</Notice>
          <Textarea
            label="Respuesta"
            required
            value={respuesta}
            onChange={e => setRespuesta(e.target.value)}
            placeholder="Describe la corrección realizada..."
          />
          <div className="ui-field">
            <span className="ui-field__label">Subir nueva versión (PDF)</span>
            <div className="ui-inline">
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                aria-label="Seleccionar nuevo archivo PDF"
                onChange={e => {
                  const name = e.target.files?.[0]?.name ?? ''
                  setNewFileName(name)
                  if (name) setVersionId('')
                }}
              />
              <Button variant="secondary" onClick={() => fileRef.current?.click()}>
                Seleccionar nuevo PDF
              </Button>
              {newFileName ? <span>{newFileName}</span> : <span className="ui-muted">Ningún archivo nuevo seleccionado</span>}
            </div>
          </div>
          {!newFileName && (
            <Select label="O elegir versión existente del mérito" value={versionId} onChange={e => setVersionId(e.target.value)}>
              <option value="">Selecciona una versión</option>
              {meritDocs.map(d => (
                <option key={d.id} value={String(d.id)}>
                  v{String(d.numero_version)} · {String(d.nombre_archivo)}
                </option>
              ))}
            </Select>
          )}
          <FormFeedback error={error} />
          <div className="ui-inline">
            <Button type="submit">{busy ? 'Enviando…' : 'Enviar subsanación'}</Button>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}


function ValidationQuickModal({
  api,
  presentation,
  meritTitle,
  existingValidation,
  assignmentId,
  hasEvaluation,
  close,
  saved,
}: {
  api: Api
  presentation: Row
  meritTitle: string
  existingValidation?: Row
  assignmentId?: number
  hasEvaluation: boolean
  close: () => void
  saved: (valRow: Row, isNonCompliant: boolean) => void
}) {
  const [decision, setDecision] = useState(
    existingValidation?.decision != null ? String(Boolean(existingValidation.decision)) : '',
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)

  return (
    <Modal title={existingValidation ? 'Editar validación' : 'Registrar validación'} busy={busy} close={close}>
      <form
        className="ui-stack"
        onSubmit={async e => {
          e.preventDefault()
          if (lock.current) return
          lock.current = true
          setBusy(true)
          setError('')
          try {
            if (decision !== 'true' && decision !== 'false') throw new Error('Selecciona una decisión.')
            if (!hasEvaluation && assignmentId != null) {
              await api.create('evaluaciones', { id_comision_asignada: assignmentId })
            }
            const boolDecision = decision === 'true'
            const result = existingValidation
              ? await api.update('validaciones', existingValidation.id, { decision: boolDecision })
              : await api.create('validaciones', { id_presentacion_m: Number(presentation.id), decision: boolDecision })
            saved(result, !boolDecision)
          } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo registrar la validación.')
          } finally {
            lock.current = false
            setBusy(false)
          }
        }}
      >
        <fieldset disabled={busy} className="user-form-fields ui-stack">
          <Input label="Mérito presentado" value={meritTitle} readOnly disabled />
          <Select label="Decisión" required value={decision} onChange={e => setDecision(e.target.value)}>
            <option value="">Selecciona una decisión</option>
            <option value="true">Conforme</option>
            <option value="false">No conforme</option>
          </Select>
          {decision === 'false' && (
            <Notice tone="warning">
              Al guardar como No conforme se te dirigirá a Observaciones para registrar la observación correspondiente.
            </Notice>
          )}
          <FormFeedback error={error} />
          <div className="ui-inline">
            <Button type="submit">{busy ? 'Guardando…' : decision === 'false' ? 'Guardar y registrar observación' : 'Guardar validación'}</Button>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}

function ObservationModal({
  api,
  obs,
  postId,
  initialRubroId,
  initialSubrubroId,
  initialItemId,
  initialValId,
  rubroOptions,
  subrubros,
  items,
  validaciones,
  presentaciones,
  meritos,
  close,
  saved,
}: {
  api: Api
  obs?: Row
  postId: number
  initialRubroId: string
  initialSubrubroId: string
  initialItemId: string
  initialValId: string
  rubroOptions: Row[]
  subrubros: Row[]
  items: Row[]
  validaciones: Row[]
  presentaciones: Row[]
  meritos: Row[]
  close: () => void
  saved: () => void
}) {
  const [rubroId, setRubroId] = useState(initialRubroId)
  const [subrubroId, setSubrubroId] = useState(initialSubrubroId)
  const [itemId, setItemId] = useState(initialItemId)
  const [valId, setValId] = useState(() => (obs ? String(obs.id_validacion) : initialValId))
  const [justificacion, setJustificacion] = useState(() => String(obs?.justificacion ?? ''))
  const [fechaLimite, setFechaLimite] = useState(() => (obs?.fecha_limite ? String(obs.fecha_limite).slice(0, 16) : ''))
  const [resuelta, setResuelta] = useState(() => (obs ? String(Boolean(obs.estado)) : 'false'))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  const [nowStamp] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16))

  const subOptions = useMemo(
    () => (rubroId ? subrubros.filter(s => String(s.id_rubro) === rubroId).sort((a, b) => Number(a.orden) - Number(b.orden)) : []),
    [rubroId, subrubros],
  )
  const itemOptions = useMemo(
    () => (subrubroId ? items.filter(i => String(i.id_sub_rubro) === subrubroId).sort((a, b) => Number(a.id) - Number(b.id)) : []),
    [subrubroId, items],
  )

  const presById = useMemo(() => new Map(presentaciones.map(p => [Number(p.id), p])), [presentaciones])
  const subById = useMemo(() => new Map(subrubros.map(s => [Number(s.id), s])), [subrubros])
  const itemById = useMemo(() => new Map(items.map(i => [Number(i.id), i])), [items])

  const filteredValidations = useMemo(() => {
    return validaciones.filter(v => {
      if (!obs && v.decision == null && String(v.id) !== initialValId) return false
      const pres = presById.get(Number(v.id_presentacion_m))
      if (!pres || Number(pres.id_postulacion) !== postId) return false
      const item = pres.id_item != null ? itemById.get(Number(pres.id_item)) : undefined
      const effSubId = pres.id_sub_rubro != null ? Number(pres.id_sub_rubro) : item ? Number(item.id_sub_rubro) : undefined
      const sub = effSubId !== undefined ? subById.get(effSubId) : undefined
      const effRubroId = sub ? Number(sub.id_rubro) : undefined
      if (rubroId && String(effRubroId ?? '') !== rubroId) return false
      if (subrubroId && String(effSubId ?? '') !== subrubroId) return false
      if (itemId && String(pres.id_item ?? '') !== itemId) return false
      return true
    })
  }, [validaciones, obs, initialValId, presById, postId, itemById, subById, rubroId, subrubroId, itemId])

  return (
    <Modal title={obs ? 'Editar observación' : 'Registrar observación'} busy={busy} close={close}>
      <form
        className="ui-stack"
        onSubmit={async e => {
          e.preventDefault()
          if (lock.current) return
          lock.current = true
          setBusy(true)
          setError('')
          try {
            if (!valId) throw new Error('Selecciona la validación asociada a la observación.')
            if (!justificacion.trim()) throw new Error('Ingresa la justificación de la observación.')
            if (obs) {
              await api.update('observaciones', obs.id, {
                id_validacion: Number(valId),
                justificacion: justificacion.trim(),
                fecha_limite: fechaLimite || null,
                estado: resuelta === 'true',
              })
            } else {
              await api.create('observaciones', {
                id_validacion: Number(valId),
                justificacion: justificacion.trim(),
                fecha_limite: fechaLimite || null,
              })
            }
            saved()
          } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo guardar la observación.')
          } finally {
            lock.current = false
            setBusy(false)
          }
        }}
      >
        <fieldset disabled={busy} className="user-form-fields ui-stack">
          {!obs && (
            <div className="grid items-start gap-4 md:grid-cols-3">
              <Select
                label="Rubro"
                value={rubroId}
                onChange={e => {
                  setRubroId(e.target.value)
                  setSubrubroId('')
                  setItemId('')
                  setValId('')
                }}
              >
                <option value="">Todos los rubros</option>
                {rubroOptions.map(r => (
                  <option key={r.id} value={String(r.id)}>{String(r.numero)}. {String(r.denominacion)}</option>
                ))}
              </Select>
              {subOptions.length > 0 && (
                <Select
                  label="Subrubro"
                  value={subrubroId}
                  onChange={e => {
                    setSubrubroId(e.target.value)
                    setItemId('')
                    setValId('')
                  }}
                >
                  <option value="">Todos los subrubros</option>
                  {subOptions.map(s => (
                    <option key={s.id} value={String(s.id)}>{String(s.descripcion)}</option>
                  ))}
                </Select>
              )}
              {itemOptions.length > 0 && (
                <Select
                  label="Ítem"
                  value={itemId}
                  onChange={e => {
                    setItemId(e.target.value)
                    setValId('')
                  }}
                >
                  <option value="">Todos los ítems</option>
                  {itemOptions.map(i => (
                    <option key={i.id} value={String(i.id)}>{String(i.descripcion)}</option>
                  ))}
                </Select>
              )}
            </div>
          )}
          <Select label="Validación" required disabled={Boolean(obs)} value={valId} onChange={e => setValId(e.target.value)}>
            <option value="">Selecciona una validación</option>
            {filteredValidations.map(v => (
              <option key={v.id} value={String(v.id)}>
                {relationLabel('validaciones', v, { presentaciones, meritos })}
              </option>
            ))}
          </Select>
          <Textarea label="Justificación" required value={justificacion} onChange={e => setJustificacion(e.target.value)} />
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Input
              label="Fecha límite"
              type="datetime-local"
              min={!obs ? nowStamp : undefined}
              value={fechaLimite}
              onChange={e => setFechaLimite(e.target.value)}
            />
            {obs && (
              <Select label="Resuelta" value={resuelta} onChange={e => setResuelta(e.target.value)}>
                <option value="false">No</option>
                <option value="true">Sí</option>
              </Select>
            )}
          </div>
          <FormFeedback error={error} />
          <div className="ui-inline">
            <Button type="submit">{busy ? 'Guardando…' : 'Guardar'}</Button>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}

function ReviewerDocumentsView({ api, writable, review }: { api: Api; writable: boolean; review: boolean }) {
  const [selectedPost] = useState(() => readRouteParam('postulacion') ?? '')
  const [tab, setTab] = useState<'presentaciones' | 'observaciones' | 'subsanaciones'>('presentaciones')
  const [previewDoc, setPreviewDoc] = useState<Row | null>(null)
  const [rubroFilter, setRubroFilter] = useState('')
  const [subrubroFilter, setSubrubroFilter] = useState('')
  const [itemFilter, setItemFilter] = useState('')
  const [validatingPres, setValidatingPres] = useState<Row | null>(null)
  const [obsEditor, setObsEditor] = useState<Row | 'new' | null>(null)
  const [pendingObsValId, setPendingObsValId] = useState('')
  const [feedback, setFeedback] = useState('')

  const loadMeta = useCallback(async () => {
    const [postulaciones, convocatorias, legajos, docentes, asignaciones, evaluaciones, presentaciones, meritos, validaciones, observaciones, subsanaciones, documentos, rubros, subrubros, items] = await Promise.all([
      api.all('postulaciones'),
      api.all('convocatorias').catch(() => []),
      api.all('legajos').catch(() => []),
      api.all('docentes').catch(() => []),
      api.all('asignaciones-comision').catch(() => []),
      api.all('evaluaciones').catch(() => []),
      api.all('presentaciones').catch(() => []),
      api.all('meritos').catch(() => []),
      api.all('validaciones').catch(() => []),
      api.all('observaciones').catch(() => []),
      api.all('subsanaciones').catch(() => []),
      api.all('documentos').catch(() => []),
      api.all('rubros').catch(() => []),
      api.all('subrubros').catch(() => []),
      api.all('items').catch(() => []),
    ])
    return { postulaciones, convocatorias, legajos, docentes, asignaciones, evaluaciones, presentaciones, meritos, validaciones, observaciones, subsanaciones, documentos, rubros, subrubros, items }
  }, [api])
  const remote = useApiRemote(api, loadMeta)

  const postLabel = (p: Row) => {
    const conv = remote.data?.convocatorias.find(c => Number(c.id) === Number(p.id_convocatoria))
    const legajo = remote.data?.legajos.find(l => Number(l.id) === Number(p.id_legajo))
    const doc = legajo ? remote.data?.docentes.find(d => Number(d.id) === Number(legajo.id_docente)) : undefined
    const teacherName = doc ? `${String(doc.nombres)} ${String(doc.apellidos)}` : `Postulación #${p.id}`
    const convText = conv?.num_resolucion ? ` · ${String(conv.num_resolucion)}` : ''
    const procText = p.categoria_solicitada ? `Promoción (${String(p.categoria_solicitada)})` : 'Ratificación'
    return `${teacherName}${convText} · ${procText}`
  }

  const postIdNum = selectedPost ? Number(selectedPost) : null
  const selectedTableId = useMemo(() => {
    if (postIdNum == null || !remote.data) return null
    const post = remote.data.postulaciones.find(p => Number(p.id) === postIdNum)
    const conv = post ? remote.data.convocatorias.find(c => Number(c.id) === Number(post.id_convocatoria)) : undefined
    return conv ? Number(conv.id_tabla_calificacion) : null
  }, [remote.data, postIdNum])

  const rubroById = useMemo(
    () => new Map((remote.data?.rubros ?? []).map(r => [Number(r.id), r])),
    [remote.data?.rubros],
  )
  const itemById = useMemo(
    () => new Map((remote.data?.items ?? []).map(i => [Number(i.id), i])),
    [remote.data?.items],
  )
  const subrubroById = useMemo(
    () => new Map((remote.data?.subrubros ?? []).map(s => [Number(s.id), s])),
    [remote.data?.subrubros],
  )
  const meritById = useMemo(
    () => new Map((remote.data?.meritos ?? []).map(m => [Number(m.id), m])),
    [remote.data?.meritos],
  )
  const presById = useMemo(
    () => new Map((remote.data?.presentaciones ?? []).map(p => [Number(p.id), p])),
    [remote.data?.presentaciones],
  )
  const valById = useMemo(
    () => new Map((remote.data?.validaciones ?? []).map(v => [Number(v.id), v])),
    [remote.data?.validaciones],
  )
  const valByPresId = useMemo(
    () => new Map((remote.data?.validaciones ?? []).map(v => [Number(v.id_presentacion_m), v])),
    [remote.data?.validaciones],
  )

  const rubroOptions = useMemo(() => {
    const all = remote.data?.rubros ?? []
    const scoped = selectedTableId != null ? all.filter(r => Number(r.id_tabla_calificacion) === selectedTableId) : all
    return [...scoped].sort((a, b) => Number(a.numero) - Number(b.numero))
  }, [remote.data?.rubros, selectedTableId])

  const subrubroOptions = useMemo(() => {
    if (!rubroFilter) return []
    return (remote.data?.subrubros ?? [])
      .filter(s => String(s.id_rubro) === rubroFilter)
      .sort((a, b) => Number(a.orden) - Number(b.orden))
  }, [remote.data?.subrubros, rubroFilter])

  const itemOptions = useMemo(() => {
    if (!subrubroFilter) return []
    return (remote.data?.items ?? [])
      .filter(i => String(i.id_sub_rubro) === subrubroFilter)
      .sort((a, b) => Number(a.id) - Number(b.id))
  }, [remote.data?.items, subrubroFilter])

  const filteredPresentations = useMemo(() => {
    if (postIdNum == null || !remote.data) return []
    return remote.data.presentaciones.filter(p => {
      if (Number(p.id_postulacion) !== postIdNum) return false
      const item = p.id_item != null ? itemById.get(Number(p.id_item)) : undefined
      const effSubId = p.id_sub_rubro != null ? Number(p.id_sub_rubro) : item ? Number(item.id_sub_rubro) : undefined
      const sub = effSubId !== undefined ? subrubroById.get(effSubId) : undefined
      const effRubroId = sub ? Number(sub.id_rubro) : undefined
      if (rubroFilter && String(effRubroId ?? '') !== rubroFilter) return false
      if (subrubroFilter && String(effSubId ?? '') !== subrubroFilter) return false
      if (itemFilter && String(p.id_item ?? '') !== itemFilter) return false
      return true
    })
  }, [remote.data, postIdNum, itemById, subrubroById, rubroFilter, subrubroFilter, itemFilter])

  const presIds = useMemo(
    () => (postIdNum == null ? null : new Set(filteredPresentations.map(p => Number(p.id)))),
    [postIdNum, filteredPresentations],
  )
  const filteredValidations = useMemo(() => {
    if (!presIds || !remote.data) return []
    return remote.data.validaciones.filter(v => presIds.has(Number(v.id_presentacion_m)))
  }, [remote.data, presIds])
  const valIds = useMemo(
    () => (postIdNum == null ? null : new Set(filteredValidations.map(v => Number(v.id)))),
    [postIdNum, filteredValidations],
  )
  const filteredObservations = useMemo(() => {
    if (!valIds || !remote.data) return []
    return remote.data.observaciones.filter(o => valIds.has(Number(o.id_validacion)))
  }, [remote.data, valIds])
  const obsById = useMemo(
    () => new Map((remote.data?.observaciones ?? []).map(o => [Number(o.id), o])),
    [remote.data?.observaciones],
  )
  const obsIds = useMemo(
    () => (postIdNum == null ? null : new Set(filteredObservations.map(o => Number(o.id)))),
    [postIdNum, filteredObservations],
  )
  const filteredSubsanaciones = useMemo(() => {
    if (!obsIds || !remote.data) return []
    return remote.data.subsanaciones.filter(s => obsIds.has(Number(s.id_observacion_documental)))
  }, [remote.data, obsIds])

  const docById = useMemo(
    () => new Map((remote.data?.documentos ?? []).map(d => [Number(d.id), d])),
    [remote.data?.documentos],
  )

  const groupedPresentations = useMemo(
    () => groupRowsByRubricHierarchy(filteredPresentations, p => p, { rubroById, subrubroById, itemById }),
    [filteredPresentations, rubroById, subrubroById, itemById],
  )

  const groupedObservations = useMemo(
    () => groupRowsByRubricHierarchy(
      filteredObservations,
      obs => {
        const val = valById.get(Number(obs.id_validacion))
        return val ? presById.get(Number(val.id_presentacion_m)) : undefined
      },
      { rubroById, subrubroById, itemById },
    ),
    [filteredObservations, valById, presById, rubroById, subrubroById, itemById],
  )

  const groupedSubsanaciones = useMemo(
    () => groupRowsByRubricHierarchy(
      filteredSubsanaciones,
      sub => {
        const obs = obsById.get(Number(sub.id_observacion_documental))
        const val = obs ? valById.get(Number(obs.id_validacion)) : undefined
        return val ? presById.get(Number(val.id_presentacion_m)) : undefined
      },
      { rubroById, subrubroById, itemById },
    ),
    [filteredSubsanaciones, obsById, valById, presById, rubroById, subrubroById, itemById],
  )

  const renderPresentationCard = (p: Row) => {
    const merit = meritById.get(Number(p.id_registro_merito))
    const doc = docById.get(Number(p.id_version_doc))
    const val = valByPresId.get(Number(p.id))
    const item = p.id_item != null ? itemById.get(Number(p.id_item)) : undefined
    const effSubId = p.id_sub_rubro != null ? Number(p.id_sub_rubro) : item ? Number(item.id_sub_rubro) : undefined
    const sub = effSubId !== undefined ? subrubroById.get(effSubId) : undefined
    const meritTitle = merit?.descripcion ? String(merit.descripcion).trim() : `Mérito #${p.id_registro_merito}`
    const normalizedTitle = meritTitle.toLocaleLowerCase()
    const matchesSubOrItem = Boolean(
      (sub && normalizedTitle === String(sub.descripcion ?? '').trim().toLocaleLowerCase()) ||
      (item && normalizedTitle === String(item.descripcion ?? '').trim().toLocaleLowerCase()),
    )
    return (
      <details key={p.id} open className="remote-record ui-stack">
        <summary className="panel-header-row">
          {!matchesSubOrItem ? <h4>{meritTitle}</h4> : <span />}
          {val ? (
            <Badge tone={val.decision === true ? 'success' : val.decision === false ? 'danger' : 'neutral'}>
              {val.decision === true ? 'Conforme' : val.decision === false ? 'No conforme' : 'Pendiente'}
            </Badge>
          ) : (
            <Badge tone="neutral">Sin validar</Badge>
          )}
        </summary>
        <dl className="remote-details">
          <div><dt>Cantidad declarada</dt><dd>{String(p.cantidad_declarada ?? '1')}</dd></div>
          <div><dt>Documento</dt><dd>{doc ? `v${String(doc.numero_version)} · ${String(doc.nombre_archivo)}` : `#${p.id_version_doc}`}</dd></div>
          {p.fecha_presentacion != null && (
            <div><dt>Fecha de presentación</dt><dd>{formatDate(String(p.fecha_presentacion))}</dd></div>
          )}
        </dl>
        <div className="ui-inline">
          {doc && (
            <Button variant="primary" onClick={() => setPreviewDoc(doc)}>
              Visualizar archivo
            </Button>
          )}
          {writable && (
            <Button variant="secondary" onClick={() => { setFeedback(''); setValidatingPres(p) }}>
              {val ? 'Editar validación' : 'Registrar validación'}
            </Button>
          )}
        </div>
      </details>
    )
  }

  const renderObservationCard = (obs: Row) => {
    const val = valById.get(Number(obs.id_validacion))
    const pres = val ? presById.get(Number(val.id_presentacion_m)) : undefined
    const merit = pres ? meritById.get(Number(pres.id_registro_merito)) : undefined
    return (
      <article key={obs.id} className="remote-record ui-stack">
        <div className="panel-header-row">
          <h4>{merit?.descripcion ? String(merit.descripcion) : `Observación #${obs.id}`}</h4>
          <Badge tone={obs.estado ? 'success' : 'warning'}>
            {obs.estado ? 'Resuelta' : 'Pendiente'}
          </Badge>
        </div>
        <dl className="remote-details">
          <div><dt>Justificación</dt><dd>{String(obs.justificacion ?? '')}</dd></div>
          <div><dt>Fecha límite</dt><dd>{obs.fecha_limite ? formatDate(String(obs.fecha_limite)) : 'Sin fecha límite'}</dd></div>
        </dl>
        {writable && (
          <div className="ui-inline">
            <Button variant="secondary" onClick={() => { setFeedback(''); setPendingObsValId(''); setObsEditor(obs) }}>
              Editar observación
            </Button>
          </div>
        )}
      </article>
    )
  }

  const renderSubsanacionCard = (sub: Row) => {
    const obs = obsById.get(Number(sub.id_observacion_documental))
    const val = obs ? valById.get(Number(obs.id_validacion)) : undefined
    const pres = val ? presById.get(Number(val.id_presentacion_m)) : undefined
    const merit = pres ? meritById.get(Number(pres.id_registro_merito)) : undefined
    const doc = docById.get(Number(sub.id_version_documento))
    return (
      <article key={sub.id} className="remote-record ui-stack">
        <div className="panel-header-row">
          <h4>{merit?.descripcion ? String(merit.descripcion) : `Subsanación #${sub.id}`}</h4>
          <Badge tone={sub.estado_revision ? 'success' : 'neutral'}>
            {sub.estado_revision ? 'Aprobada' : 'Pendiente de revisión'}
          </Badge>
        </div>
        <dl className="remote-details">
          <div><dt>Observación</dt><dd>{obs?.justificacion ? String(obs.justificacion) : `#${sub.id_observacion_documental}`}</dd></div>
          <div><dt>Respuesta</dt><dd>{String(sub.descripcion_respuesta ?? '')}</dd></div>
          <div><dt>Nueva versión</dt><dd>{doc ? `v${String(doc.numero_version)} · ${String(doc.nombre_archivo)}` : `#${sub.id_version_documento}`}</dd></div>
          {sub.fecha_envio != null && (
            <div><dt>Fecha de envío</dt><dd>{formatDate(String(sub.fecha_envio))}</dd></div>
          )}
        </dl>
        <div className="ui-inline">
          {doc && (
            <Button variant="primary" onClick={() => setPreviewDoc(doc)}>
              Visualizar archivo (v{String(doc.numero_version)})
            </Button>
          )}
          {review && !sub.estado_revision && (
            <Action
              label="Aprobar subsanación"
              run={() => api.update('subsanaciones', sub.id, { estado_revision: true })}
              done={() => {
                setFeedback('Subsanación aprobada.')
                api.invalidate()
                remote.reload()
              }}
            />
          )}
        </div>
      </article>
    )
  }

  const selectedPostObj = useMemo(
    () => (selectedPost && remote.data ? remote.data.postulaciones.find(p => String(p.id) === selectedPost) : undefined),
    [selectedPost, remote.data],
  )

  return (
    <div className="ui-stack">
      <Panel className="ui-stack">
        <div className="panel-header-row">
          <div className="ui-stack">
            <h2>Revisión documental</h2>
            {selectedPostObj && <p className="ui-muted">{postLabel(selectedPostObj)}</p>}
          </div>
          <ActionLink href={href('consulta')}>Ir a Legajos asignados</ActionLink>
        </div>
        <RemoteStatus {...remote} />
        <FormFeedback message={feedback} />
        {remote.data && !selectedPost && (
          <Notice>
            {remote.data.postulaciones.length
              ? 'Selecciona un expediente desde «Legajos asignados» para revisar su documentación.'
              : 'No hay expedientes asignados para revisión documental.'}
          </Notice>
        )}
        {selectedPost && remote.data && (
          <div className="grid items-start gap-4 md:grid-cols-3">
            <Select
              label="Rubro"
              value={rubroFilter}
              onChange={e => {
                setRubroFilter(e.target.value)
                setSubrubroFilter('')
                setItemFilter('')
              }}
            >
              <option value="">Todos los rubros</option>
              {rubroOptions.map(r => (
                <option key={r.id} value={String(r.id)}>{String(r.numero)}. {String(r.denominacion)}</option>
              ))}
            </Select>
            {subrubroOptions.length > 0 && (
              <Select
                label="Subrubro"
                value={subrubroFilter}
                onChange={e => {
                  setSubrubroFilter(e.target.value)
                  setItemFilter('')
                }}
              >
                <option value="">Todos los subrubros</option>
                {subrubroOptions.map(s => (
                  <option key={s.id} value={String(s.id)}>{String(s.descripcion)}</option>
                ))}
              </Select>
            )}
            {itemOptions.length > 0 && (
              <Select
                label="Ítem"
                value={itemFilter}
                onChange={e => setItemFilter(e.target.value)}
              >
                <option value="">Todos los ítems</option>
                {itemOptions.map(i => (
                  <option key={i.id} value={String(i.id)}>{String(i.descripcion)}</option>
                ))}
              </Select>
            )}
          </div>
        )}
        {!remote.data?.postulaciones.length && !remote.loading && !remote.error && (
          <Notice>No hay expedientes asignados para revisión documental.</Notice>
        )}
      </Panel>
      {selectedPost && remote.data && (
        <>
          <nav className="task-tabs" aria-label="Revisión documental del expediente">
            <button type="button" aria-current={tab === 'presentaciones' ? 'page' : undefined} onClick={() => setTab('presentaciones')}>
              Méritos presentados
            </button>
            <button type="button" aria-current={tab === 'observaciones' ? 'page' : undefined} onClick={() => setTab('observaciones')}>
              Observaciones
            </button>
            <button type="button" aria-current={tab === 'subsanaciones' ? 'page' : undefined} onClick={() => setTab('subsanaciones')}>
              Subsanaciones
            </button>
          </nav>
          {tab === 'presentaciones' && (
            <Panel className="ui-stack">
              <div className="panel-header-row">
                <h3>Méritos presentados</h3>
                <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar méritos presentados" title="Recargar méritos presentados" onClick={remote.reload}>
                  <span aria-hidden="true">↻</span>
                </Button>
              </div>
              <RubricGroupList
                groups={groupedPresentations}
                renderCard={renderPresentationCard}
                emptyTitle="No hay méritos presentados"
                emptyBody="No hay méritos presentados que coincidan con los filtros seleccionados."
              />
            </Panel>
          )}
          {tab === 'observaciones' && (
            <Panel className="ui-stack">
              <div className="panel-header-row">
                <h3>Observaciones</h3>
                <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar observaciones" title="Recargar observaciones" onClick={remote.reload}>
                  <span aria-hidden="true">↻</span>
                </Button>
              </div>
              {writable && (
                <div className="ui-inline">
                  <Button onClick={() => { setFeedback(''); setObsEditor('new') }}>
                    Registrar observación
                  </Button>
                </div>
              )}
              <RubricGroupList
                groups={groupedObservations}
                renderCard={renderObservationCard}
                emptyTitle="No hay observaciones registradas"
                emptyBody="No existen observaciones registradas para los filtros seleccionados."
              />
            </Panel>
          )}
          {tab === 'subsanaciones' && (
            <Panel className="ui-stack">
              <div className="panel-header-row">
                <h3>Subsanaciones</h3>
                <Button variant="ghost" className="icon-button" disabled={remote.loading} aria-label="Recargar subsanaciones" title="Recargar subsanaciones" onClick={remote.reload}>
                  <span aria-hidden="true">↻</span>
                </Button>
              </div>
              <RubricGroupList
                groups={groupedSubsanaciones}
                renderCard={renderSubsanacionCard}
                emptyTitle="No hay subsanaciones registradas"
                emptyBody="No existen subsanaciones registradas para los filtros seleccionados."
              />
            </Panel>
          )}
        </>
      )}
      {validatingPres && remote.data && (() => {
        const asig = remote.data.asignaciones.find(a => Number(a.id_postulacion) === Number(validatingPres.id_postulacion))
        const hasEval = asig ? remote.data.evaluaciones.some(e => Number(e.id_comision_asignada) === Number(asig.id)) : false
        return (
        <ValidationQuickModal
          api={api}
          presentation={validatingPres}
          meritTitle={
            meritById.get(Number(validatingPres.id_registro_merito))?.descripcion
              ? String(meritById.get(Number(validatingPres.id_registro_merito))!.descripcion)
              : `Mérito presentado #${validatingPres.id}`
          }
          existingValidation={valByPresId.get(Number(validatingPres.id))}
          assignmentId={asig ? Number(asig.id) : undefined}
          hasEvaluation={hasEval}
          close={() => setValidatingPres(null)}
          saved={(valRow, isNonCompliant) => {
            const targetPres = validatingPres
            setValidatingPres(null)
            api.invalidate()
            remote.reload()
            if (isNonCompliant) {
              const item = targetPres.id_item != null ? itemById.get(Number(targetPres.id_item)) : undefined
              const effSubId = targetPres.id_sub_rubro != null ? Number(targetPres.id_sub_rubro) : item ? Number(item.id_sub_rubro) : undefined
              const sub = effSubId !== undefined ? subrubroById.get(effSubId) : undefined
              setRubroFilter(sub ? String(sub.id_rubro) : '')
              setSubrubroFilter(effSubId !== undefined ? String(effSubId) : '')
              setItemFilter(item ? String(item.id) : '')
              setPendingObsValId(String(valRow.id))
              setTab('observaciones')
              setObsEditor('new')
              setFeedback('Validación registrada como No conforme. Registra la observación correspondiente.')
            } else {
              setFeedback('Validación registrada.')
            }
          }}
        />
        )
      })()}
      {obsEditor && remote.data && postIdNum != null && (
        <ObservationModal
          api={api}
          obs={obsEditor === 'new' ? undefined : obsEditor}
          postId={postIdNum}
          initialRubroId={rubroFilter}
          initialSubrubroId={subrubroFilter}
          initialItemId={itemFilter}
          initialValId={obsEditor === 'new' ? pendingObsValId : ''}
          rubroOptions={rubroOptions}
          subrubros={remote.data.subrubros}
          items={remote.data.items}
          validaciones={remote.data.validaciones}
          presentaciones={remote.data.presentaciones}
          meritos={remote.data.meritos}
          close={() => {
            setObsEditor(null)
            setPendingObsValId('')
          }}
          saved={() => {
            setObsEditor(null)
            setPendingObsValId('')
            setFeedback('Observación registrada.')
            api.invalidate()
            remote.reload()
          }}
        />
      )}
      {previewDoc && (
        <Modal title={String(previewDoc.nombre_archivo ?? 'Archivo PDF')} busy={false} close={() => setPreviewDoc(null)}>
          <div className="ui-stack">
            <Notice tone="warning">
              No es posible visualizar el archivo «{String(previewDoc.nombre_archivo ?? 'documento.pdf')}» porque no existe almacenamiento binario conectado en esta demostración.
            </Notice>
            <div className="ui-inline">
              <Button variant="secondary" onClick={() => setPreviewDoc(null)}>Cerrar</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}