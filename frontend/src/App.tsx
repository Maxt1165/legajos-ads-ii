import { useEffect, useRef, useState } from 'react'
import { Badge, Button, EmptyState, Notice, Panel, Select } from './components/ui'
import { ComponentCatalog } from './ComponentCatalog'
import { SessionProvider } from './auth/SessionProvider'
import { useSession } from './auth/context'
import { useDemoStore } from './app/useDemoStore'
import { assignedTeachers, canEvaluate, closureIssues, currentTeacher, withAudit } from './app/demo'
import type { DemoState } from './app/demo'
import { Dashboard } from './app/Dashboard'
import { href, menuFor, readRoute, routes } from './app/navigation'
import type { RouteId } from './app/navigation'
import { DocumentReview } from './features/evaluation/DocumentReview'
import { Recommendations } from './features/evaluation/Recommendations'
import { Reports } from './features/evaluation/Reports'
import { TeacherSearch, TeacherSummary } from './features/evaluation/shared'
import type { Workspace } from './features/evaluation/model'
import { finalReportIssues } from './features/evaluation/model'
import { AssignedRecords, TeacherRecords } from './features/records/TeacherRecords'
import { applyMeritChanges, presentRecords } from './features/records/model'
import type { RecordView } from './features/records/model'
import type { Gradebook } from './features/records/gradingModel'
import { Grading } from './features/records/Grading'
import { canAccess } from './features/admin/model'
import { administrationChanges } from './features/admin/relations'
import { applyGradeChanges, evaluationDetails } from './app/evaluationRelations'
import { registerValidation } from './app/validationActivity'
import { saveCorrectionDrafts, submitCorrections } from './features/records/corrections'
import type { AdminView, Administration } from './features/admin/model'
import { AdminScreens } from './features/admin/AdminScreens'
import { ResultsConsultation } from './features/admin/ResultsConsultation'
import './styles/workbench.css'
import './styles/records.css'
import './styles/application.css'

type Store = ReturnType<typeof useDemoStore>
const evaluationViews: RouteId[] = ['documentos', 'calificacion', 'recomendaciones', 'informes']
const teacherTasks = [
  { id: 'registro', label: 'Méritos y documentos' },
  { id: 'presentacion', label: 'Presentación' },
  { id: 'estado', label: 'Seguimiento' },
  { id: 'subsanacion', label: 'Subsanaciones' },
] as const
const evaluationTasks = [
  { id: 'documentos', label: 'Documentación' },
  { id: 'calificacion', label: 'Calificación' },
  { id: 'recomendaciones', label: 'Recomendación' },
  { id: 'informes', label: 'Informes' },
] as const

function WorkspaceApp({ state, update, notice }: Store) {
  const { actor, role, isDemo, switchProfile, signOut } = useSession()
  const [route, setRoute] = useState(readRoute)
  const [mobileMenu, setMobileMenu] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const active = routes.find(r => r.id === route.id)
  const view = route.id
  const permitted = !!view && canAccess(view, role, state.administration)
  const assigned = assignedTeachers(actor, state).filter(t => state.records[t.id].presented)
  const selectedId = route.teacherId ?? assigned.find(t => !currentTeacher(state, t.id).complete)?.id ?? assigned[0]?.id
  const selected = assigned.find(t => t.id === selectedId)
  const teacher = selected ? currentTeacher(state, selected.id) : null
  const ownTeacher = actor.teacherId ? currentTeacher(state, actor.teacherId) : null
  const process = teacher ? state.administration.processes.find(p => p.id === state.records[teacher.id].processId) : undefined
  const processClosed = process?.status === 'Cerrada'
  const ownProcessClosed = !!ownTeacher && state.administration.processes.find(p => p.id === state.records[ownTeacher.id].processId)?.status === 'Cerrada'
  const menuActive = ['presentacion', 'estado'].includes(view ?? '') ? 'registro'
    : evaluationViews.includes(view as RouteId) && view !== 'informes' ? 'consulta' : view

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute())
      setMobileMenu(false)
      requestAnimationFrame(() => {
        titleRef.current?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  function commit(change: (current: Workspace) => Workspace) {
    if (!teacher || processClosed || !permitted || !canEvaluate(actor, role, teacher.id, state)) return
    update(current => {
      const workspace = change(current.workspace)
      const validations = workspace.validations.filter(validation => !current.workspace.validations.some(old => old.id === validation.id))
      if (validations.length) return validations.reduce((state, validation) => registerValidation(state, actor, teacher.id, validation), current)
      return withAudit({ ...current, workspace }, actor, 'Actualizar evaluación', `${active?.title} · ${teacher.name}`)
    })
  }
  function saveAdministration(next: Administration) {
    if (role !== 'Administrador' || !actor.active) return
    update(current => ({ ...current, administration: administrationChanges(current.administration, next, actor.id) }))
  }
  function saveRecord(next: DemoState['records'][string]) {
    if (!ownTeacher || role !== 'Docente' || !permitted) return
    if (view === 'registro') {
      update(current => withAudit({
        ...current,
        records: { ...current.records, [ownTeacher.id]: applyMeritChanges(current.records[ownTeacher.id], next.merits, current.administration.processes, ownTeacher.faculty) },
      }, actor, 'Actualizar méritos del legajo', ownTeacher.name))
      return
    }
    if (view === 'presentacion') {
      update(current => withAudit({ ...current, records: { ...current.records,
        [ownTeacher.id]: presentRecords(current.records[ownTeacher.id], current.administration.processes, next.processId ?? '', ownTeacher.id, ownTeacher.faculty),
      } }, actor, 'Presentar legajo', ownTeacher.name))
      return
    }
    if (view === 'subsanacion') {
      update(current => {
        const record = current.records[ownTeacher.id]
        if (current.administration.processes.find(process => process.id === record.processId)?.status === 'Cerrada') throw new Error('La convocatoria está cerrada y no admite subsanaciones.')
        const updated = next.correctionSent !== record.correctionSent ? submitCorrections(record) : saveCorrectionDrafts(record, next.observations)
        return withAudit({ ...current, records: { ...current.records, [ownTeacher.id]: updated } }, actor, next.correctionSent !== record.correctionSent ? 'Enviar subsanación' : 'Guardar respuesta documental', ownTeacher.name)
      })
      return
    }
    if (ownProcessClosed && state.records[ownTeacher.id].presented) return
    update(current => withAudit(
      { ...current, records: { ...current.records, [ownTeacher.id]: next } },
      actor, 'Actualizar legajo', active?.title ?? 'Mi legajo',
    ))
  }
  function saveGrades(next: Gradebook) {
    if (!teacher || teacher.complete || processClosed || !canEvaluate(actor, role, teacher.id, state)) return
    update(current => withAudit(applyGradeChanges(current, teacher.id, next), actor, 'Registrar calificación', teacher.name))
  }
  function closeEvaluation(acta: string) {
    if (!teacher || processClosed || !acta.trim() || !canEvaluate(actor, role, teacher.id, state)) return
    update(current => closureIssues(current, teacher.id).length ? current : withAudit({
      ...current,
      workspace: {
        ...current.workspace,
        evaluations: {
          ...current.workspace.evaluations,
          [teacher.id]: { complete: true, evaluatedAt: new Date().toISOString(), acta },
        },
      },
    }, actor, 'Concluir evaluación', teacher.name))
  }

  function renderContent() {
    if (!active) return <EmptyState title="Esta página no existe">
      <p>Utiliza el menú para continuar.</p><a href={href('inicio')}>Volver al inicio</a>
    </EmptyState>
    if (!permitted) return <EmptyState title="Esta función corresponde a otro perfil">
      <p>Selecciona una opción de tu menú para continuar.</p><a href={href('inicio')}>Ir a mi inicio</a>
    </EmptyState>
    if (view === 'inicio') return <Dashboard key={actor.id} state={state} />
    if (view === 'componentes') return <ComponentCatalog />
    if (view === 'resultados') return <ResultsConsultation
      key={actor.id} actor={actor} workspace={state.workspace}
      scores={state.gradebook.scores} gradebook={state.gradebook}
      details={index => evaluationDetails(state, actor.teacherId ?? '', index)}
    />
    if (['usuarios', 'tabla', 'procesos', 'actividad'].includes(view)) return <AdminScreens
      key={`${view}-${actor.id}`} view={view as AdminView} actor={actor} save={saveAdministration}
      state={role === 'Administrador' ? state.administration : {
        ...state.administration, activity: state.administration.activity.filter(a => a.actor === actor.name),
      }}
    />
    if (teacherTasks.some(task => task.id === view)) {
      if (!ownTeacher) return <EmptyState title="Tu cuenta aún no tiene un docente vinculado">
        Solicita a administración el vínculo de tu cuenta con un docente.
      </EmptyState>
      return <div className="ui-stack">
        <nav className="task-tabs" aria-label="Mi legajo">
          {teacherTasks.map(task => <a key={task.id} href={href(task.id)} aria-current={view === task.id ? 'page' : undefined}>{task.label}</a>)}
        </nav>
        <TeacherRecords key={`${view}-${actor.id}`} view={view as RecordView}
          teacher={ownTeacher} workspace={state.workspace} processes={state.administration.processes}
          recordStore={{ value: state.records[ownTeacher.id], save: saveRecord, notice: '' }} readOnly={ownProcessClosed}
        />
      </div>
    }
    if (view === 'consulta') return <AssignedRecords workspace={state.workspace} records={state.records} assigned={assigned} />
    if (!evaluationViews.includes(view)) return null
    const canPublish = teacher && !processClosed && finalReportIssues(teacher, state.workspace).length === 0 &&
      state.workspace.reports.some(report => report.teacherId === teacher.id && report.kind === 'final' &&
        report.recommendation?.id === state.workspace.recommendations.findLast(rec => rec.teacherId === teacher.id)?.id)
    const props = teacher ? { teacher, workspace: state.workspace, commit, readOnly: processClosed } : null
    return <div className="ui-stack page-sections">
      <TeacherSearch selected={teacher?.id ?? ''} options={assigned}
        onSelect={id => { window.location.hash = href(view, id) }}
      />
      {teacher && props ? <>
        <TeacherSummary teacher={teacher} workspace={state.workspace} />
        {processClosed && <Notice>La convocatoria está cerrada. El expediente se conserva en modo de consulta.</Notice>}
        <nav className="task-tabs" aria-label="Expediente seleccionado">
          {evaluationTasks.map(task => <a key={task.id} href={href(task.id, teacher.id)} aria-current={view === task.id ? 'page' : undefined}>{task.label}</a>)}
        </nav>
        {view === 'documentos' && <DocumentReview key={teacher.id} {...props} activity={state.administration.activity} />}
        {view === 'calificacion' && <Grading key={teacher.id} {...props}
          records={{ ...state.records[teacher.id], merits: state.records[teacher.id].presentedMerits ?? state.records[teacher.id].merits }}
          table={state.administration.tables.find(table => table.id === process?.tableId) ?? state.administration.tables[0]}
          gradebook={{ value: state.gradebook, notice: '', save: saveGrades }}
          closureIssues={closureIssues(state, teacher.id)} close={closeEvaluation}
        />}
        {view === 'recomendaciones' && <Recommendations key={teacher.id} {...props} />}
        {view === 'informes' && <>
          <Reports key={teacher.id} {...props} />
          <Panel className="ui-stack">
            <h2>Publicación de resultados</h2>
            <p className="ui-muted">Habilita la consulta de los resultados para el docente después de generar el informe final.</p>
            {state.workspace.publications?.[teacher.id]
              ? <Notice tone="success">Resultados publicados y disponibles en el portal del docente.</Notice>
              : <>
                <Button disabled={!canPublish} onClick={() => {
                  if (canPublish) commit(current => ({ ...current, publications: { ...current.publications, [teacher.id]: new Date().toISOString() } }))
                }}>Publicar resultados</Button>
                <p className="ui-field__hint">Requiere evaluación concluida, recomendación e informe final actuales.</p>
              </>}
          </Panel>
        </>}
      </> : <EmptyState title="Selecciona un expediente de tu comisión">
        <p>El docente solicitado no está asignado a tu departamento o aún no presentó su legajo.</p>
        <a href={href('consulta')}>Volver a los legajos</a>
      </EmptyState>}
    </div>
  }

  return <div className="workspace-shell">
    <a className="skip-link" href="#main-content" onClick={event => {
      event.preventDefault(); document.getElementById('main-content')?.focus()
    }}>Saltar al contenido</a>
    <aside id="main-navigation" className={`sidebar ${mobileMenu ? 'sidebar--open' : ''}`} aria-label="Navegación principal">
      <a className="brand" href={href('inicio')}>
        <span className="brand-symbol" aria-hidden="true">L</span>
        <span>Legajos<span className="brand-subtitle">UNIVERSIDAD NACIONAL DE PIURA</span></span>
      </a>
      <div className="sidebar-caption">{role === 'Docente' ? 'MI ESPACIO' : role === 'Administrador' ? 'ADMINISTRACIÓN' : 'EVALUACIÓN DOCENTE'}</div>
      <nav className="sidebar-nav" aria-label="Menú principal">
        {menuFor(role).map(id => <a key={id} href={href(id)}
          className={`nav-link ${menuActive === id ? 'is-active' : ''}`} aria-current={menuActive === id ? 'page' : undefined}>
          <span className="nav-dot" aria-hidden="true" />{routes.find(r => r.id === id)!.title}
          {id === 'subsanacion' && ownTeacher && state.records[ownTeacher.id].observations.some(o => !o.resolved) &&
            <Badge tone="warning">{state.records[ownTeacher.id].observations.filter(o => !o.resolved).length}</Badge>}
        </a>)}
      </nav>
      <div className="sidebar-bottom">
        <Button variant="ghost" onClick={() => { void signOut() }}>Cerrar sesión</Button>
        <a href={href('componentes')} className={`nav-link ${view === 'componentes' ? 'is-active' : ''}`}
          aria-current={view === 'componentes' ? 'page' : undefined}><span aria-hidden="true">◈</span>Identidad visual</a>
        <div className="sidebar-person">
          <span className="avatar" aria-hidden="true">{actor.name.split(' ').slice(0, 2).map(s => s[0]).join('')}</span>
          <div><strong>{actor.name}</strong><span>{role}</span></div>
        </div>
      </div>
    </aside>
    <div className="workspace-main">
      <header className="topbar">
        <div className="ui-inline">
          <Button variant="ghost" className="mobile-menu" aria-expanded={mobileMenu} aria-controls="main-navigation"
            onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? 'Cerrar menú' : 'Menú'}</Button>
          <p><a href={href('inicio')}>Legajos</a><span aria-hidden="true"> / </span>{active?.title ?? 'Página no encontrada'}</p>
        </div>
        {isDemo && <div className="profile-switcher">
          <Select label="Perfil de trabajo" value={actor.id} onChange={async event => {
            await switchProfile(event.target.value)
            window.location.hash = href('inicio'); setRoute(readRoute(href('inicio'))); setMobileMenu(false)
          }}>
            {state.administration.users.filter(user => user.active && user.roles.length).map(user =>
              <option key={user.id} value={user.id}>{user.name}</option>)}
          </Select>
          {actor.roles.length > 1 && <Select label="Rol activo" value={role} onChange={async event => {
            await switchProfile(actor.id, event.target.value as typeof role); window.location.hash = href('inicio')
          }}>{actor.roles.map(r => <option key={r}>{r}</option>)}</Select>}
        </div>}
      </header>
      <main id="main-content" className="workspace-content" tabIndex={-1}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">{role === 'Docente' ? 'PORTAL DOCENTE' : role === 'Administrador' ? 'ADMINISTRACIÓN' : 'COMISIÓN EVALUADORA'}</p>
            <h1 ref={titleRef} tabIndex={-1}>{active?.title ?? 'Página no encontrada'}</h1>
            <p className="ui-muted">{active?.description}</p>
          </div>
          <span className="process-label">UNP / 2026</span>
        </div>
        {notice && <Notice tone="warning">{notice}</Notice>}
        {renderContent()}
        <footer className="workspace-footer">
          <span>Legajos · Universidad Nacional de Piura</span>
          <span>Facultad de Ingeniería Industrial</span>
        </footer>
      </main>
    </div>
  </div>
}
export default function App() {
  const store = useDemoStore()
  return <SessionProvider accounts={store.state.administration.users}><WorkspaceApp {...store} /></SessionProvider>
}
