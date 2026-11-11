import { ComponentCatalog } from '../ComponentCatalog'
import { useSession } from '../auth/context'
import { WorkspaceLayout } from '../components/layout/WorkspaceLayout'
import { Button, EmptyState, Notice, Panel, TaskTabs } from '../components/ui'
import { AdminScreens } from '../features/admin/AdminScreens'
import { ResultsConsultation } from '../features/admin/ResultsConsultation'
import type { AdminView } from '../features/admin/model'
import { canAccess } from '../features/admin/model'
import { DocumentReview } from '../features/evaluation/DocumentReview'
import { Recommendations } from '../features/evaluation/Recommendations'
import { Reports } from '../features/evaluation/Reports'
import { finalReportIssues } from '../features/evaluation/model'
import { TeacherSearch, TeacherSummary } from '../features/evaluation/shared'
import { AssignedRecords } from '../features/records/AssignedRecords'
import { Grading } from '../features/records/Grading'
import { TeacherRecords } from '../features/records/TeacherRecords'
import type { RecordView } from '../features/records/model'
import { Dashboard } from './Dashboard'
import { evaluationDetails } from './evaluationRelations'
import type { RouteId } from './navigation'
import { href, routes } from './navigation'
import { assignedTeachers, closureIssues, currentTeacher } from './state'
import type { ApplicationStore } from './store'
import { evaluationTasks, evaluationViews, teacherTasks } from './tasks'
import { useWorkspaceNavigation } from './useWorkspaceNavigation'
import { workspaceActions } from './workspaceActions'

type Store = ApplicationStore
export function WorkspaceApp({ state, update, notice }: Store) {
  const { actor, role, signOut } = useSession()
  const { route, mobileMenu, setMobileMenu, titleRef } = useWorkspaceNavigation()
  const active = routes.find(r => r.id === route.id)
  const view = route.id
  const permitted = !!view && canAccess(view, role, state.administration)
  const assigned = assignedTeachers(actor, state).filter(t => state.records[t.id]?.presented)
  const selectedId = route.teacherId ?? assigned.find(t => !currentTeacher(state, t.id)?.complete)?.id ?? assigned[0]?.id
  const selected = assigned.find(t => t.id === selectedId)
  const teacher = selected ? currentTeacher(state, selected.id) : null
  const ownTeacher = actor.teacherId ? currentTeacher(state, actor.teacherId) : null
  const process = teacher ? state.administration.processes.find(p => p.id === state.records[teacher.id].processId) : undefined
  const processClosed = process?.status === 'Cerrada'
  const ownProcessClosed = !!ownTeacher && state.administration.processes.find(p => p.id === state.records[ownTeacher.id]?.processId)?.status === 'Cerrada'
  const menuActive = ['presentacion', 'estado'].includes(view ?? '') ? 'registro'
    : evaluationViews.includes(view as RouteId) && view !== 'informes' ? 'consulta' : view


  const { commit, saveAdministration, saveRecord, saveGrades, closeEvaluation } = workspaceActions({
    state, update, notice, actor, role, view, title: active?.title, permitted, teacher, ownTeacher, processClosed, ownProcessClosed,
  })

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
      key={actor.id} actor={actor} teachers={state.teachers} workspace={state.workspace}
      scores={state.gradebook.scores} gradebook={state.gradebook}
      details={index => evaluationDetails(state, actor.teacherId ?? '', index)}
    />
    if (['usuarios', 'tabla', 'procesos', 'actividad'].includes(view)) return <AdminScreens
      key={`${view}-${actor.id}`} view={view as AdminView} actor={actor} teachers={state.teachers} save={saveAdministration}
      state={role === 'Administrador' ? state.administration : {
        ...state.administration, activity: state.administration.activity.filter(a => a.actor === actor.name),
      }}
    />
    if (teacherTasks.some(task => task.id === view)) {
      if (!ownTeacher || !state.records[ownTeacher.id]) return <EmptyState title="Tu cuenta aún no tiene un docente vinculado">
        Solicita a administración el vínculo de tu cuenta con un docente.
      </EmptyState>
      return <div className="ui-stack">
        <TaskTabs label="Mi legajo" active={view} items={teacherTasks.map(task => ({ ...task, href: href(task.id) }))} />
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
        <TaskTabs label="Expediente seleccionado" active={view} items={evaluationTasks.map(task => ({ ...task, href: href(task.id, teacher.id) }))} />
        {view === 'documentos' && <DocumentReview key={teacher.id} {...props} activity={state.administration.activity} />}
        {view === 'calificacion' && (state.administration.tables.some(table => table.id === process?.tableId) ? <Grading key={teacher.id} {...props}
          records={{ ...state.records[teacher.id], merits: state.records[teacher.id].presentedMerits ?? state.records[teacher.id].merits }}
          table={state.administration.tables.find(table => table.id === process?.tableId)!}
          gradebook={{ value: state.gradebook, notice: '', save: saveGrades }}
          closureIssues={closureIssues(state, teacher.id)} close={closeEvaluation}
        /> : <EmptyState title="Sin tabla de calificación">La convocatoria no tiene una tabla disponible.</EmptyState>)}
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

  return <WorkspaceLayout actor={actor} role={role} view={view} menuActive={menuActive} active={active}
    mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} titleRef={titleRef} notice={notice} signOut={signOut}
    pendingObservations={ownTeacher ? state.records[ownTeacher.id]?.observations.filter(o => !o.resolved).length ?? 0 : 0}>
    {renderContent()}
  </WorkspaceLayout>
}
