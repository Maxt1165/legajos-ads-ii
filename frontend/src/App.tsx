import { useEffect, useRef, useState } from 'react'
import { Notice, Select } from './components/ui'
import { ComponentCatalog } from './ComponentCatalog'
import { DocumentReview } from './features/evaluation/DocumentReview'
import { Recommendations } from './features/evaluation/Recommendations'
import { Reports } from './features/evaluation/Reports'
import { TeacherSearch, TeacherSummary } from './features/evaluation/shared'
import {
  loadWorkspace,
  storageKey,
  studentTeacherId,
  teachers,
} from './features/evaluation/model'
import type { View as EvaluationView, Workspace } from './features/evaluation/model'
import { recordNavigation, useLocalState, initialRecords, isRecords } from './features/records/model'
import { observationsForRecords, publishDocuments } from './features/records/documentWorkflow'
import type { RecordView } from './features/records/model'
import { AssignedRecords, RecordDocuments, TeacherRecords } from './features/records/TeacherRecords'
import { Grading } from './features/records/Grading'
import { useGradebook } from './features/records/gradingModel'
import { adminNavigation, audit, canAccess, initialAdministration, isAdministration } from './features/admin/model'
import type { AdminView, Role } from './features/admin/model'
import { AdminScreens } from './features/admin/AdminScreens'
import { ResultsConsultation } from './features/admin/ResultsConsultation'
import './styles/workbench.css'
import './styles/records.css'

type View = EvaluationView | RecordView | AdminView

const navigation: {
  view: View
  code: string
  label: string
  title: string
  description: string
  path: string
}[] = [
  ...recordNavigation.filter(item => item.code !== '07'),
  {
    view: 'documentos',
    code: '06',
    label: 'Validar documentación',
    title: 'Revisión documental',
    description:
      'Revisa la evidencia del legajo y registra un veredicto fundamentado.',
    path: '/validar-documentacion',
  },
  {
    ...recordNavigation.find(item => item.code === '07')!,
  },
  {
    view: 'recomendaciones',
    code: '08',
    label: 'Registrar recomendación',
    title: 'Recomendaciones de evaluación',
    description:
      'Verifica los resultados y deja constancia de la recomendación del comité.',
    path: '/recomendaciones',
  },
  {
    view: 'informes',
    code: '09',
    label: 'Generar informes',
    title: 'Informes de evaluación',
    description:
      'Configura y genera un informe con los resultados del docente.',
    path: '/informes',
  },
  {
    view: 'resultados',
    code: '10',
    label: 'Consultar mi evaluación',
    title: 'Mi evaluación',
    description:
      'Revisa el puntaje por rubro, las calificaciones y las observaciones de tu legajo.',
    path: '/mi-evaluacion',
  },
  {
    ...adminNavigation[0],
  },
  ...adminNavigation.slice(1),
  {
    view: 'componentes',
    code: 'UI',
    label: 'Sistema visual',
    title: 'Sistema visual',
    description: 'Componentes compartidos e identidad de Legajos.',
    path: '/sistema-visual',
  },
]
const currentView = (): View =>
  navigation.find((item) => `#${item.path}` === window.location.hash)?.view ??
  'documentos'

function App() {
  const [view, setView] = useState<View>(currentView)
  const [teacherId, setTeacherId] = useState(
    teachers.find((teacher) => !teacher.complete)?.id ?? teachers[0].id,
  )
  const [loaded] = useState(loadWorkspace)
  const [storedWorkspace, setWorkspace] = useState(loaded.workspace)
  const [storageNotice, setStorageNotice] = useState(loaded.notice)
  const gradebook = useGradebook()
  const administration = useLocalState('legajos-administracion-v1', initialAdministration, isAdministration)
  const recordStore = useLocalState('legajos-registro-v1-D-001', initialRecords, isRecords)
  const workspace = publishDocuments(storedWorkspace, recordStore.value)
  const records = observationsForRecords(recordStore.value, workspace)
  const [accountId, setAccountId] = useState('U-002')
  const actor = administration.value.users.find(u => u.id === accountId) ?? administration.value.users[0]
  const [role, setRole] = useState<Role>('Comisión de Evaluación')
  const permitted = actor.active && actor.roles.includes(role) && canAccess(view, role)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const active = navigation.find((item) => item.view === view)!
  const isRecordView = recordNavigation.some(item => item.view === view)
  const isTeacherView = ['registro', 'presentacion', 'estado', 'subsanacion', 'resultados', 'consulta-resultados'].includes(view)
  const selectedTeacher = teachers.find(
    (t) => t.id === (view === 'resultados' ? studentTeacherId : teacherId),
  )!
  const teacher = { ...selectedTeacher, scores: gradebook.value.scores[selectedTeacher.id] ?? selectedTeacher.scores }
  const sharedRecords = { ...recordStore, value: records, save: (next: typeof recordStore.value) => {
    if (!permitted || role !== 'Docente' || actor.teacherId !== 'D-001') return
    recordStore.save(next)
    persistWorkspace(publishDocuments(workspace, next))
    administration.save(audit(administration.value, actor.name, 'Actualizar legajo', active.title))
  } }
  const sharedGrades = { ...gradebook, save: (next: typeof gradebook.value) => {
    if (!permitted || role !== 'Comisión de Evaluación') return
    gradebook.save(next)
    administration.save(audit(administration.value, actor.name, 'Registrar calificación o ajuste', 'Evaluación de legajo'))
  } }
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#main-content') return
      setView(currentView())
      requestAnimationFrame(() => titleRef.current?.focus())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  function commit(update: (current: Workspace) => Workspace) {
    if (!permitted || role !== 'Comisión de Evaluación') return
    const next = update(workspace)
    persistWorkspace(next)
    administration.save(audit(administration.value, actor.name, 'Actualizar evaluación', active.title))
  }
  function persistWorkspace(next: Workspace) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setStorageNotice('')
    } catch {
      setStorageNotice(
        'El guardado local no está disponible. Los cambios se conservan solo durante esta sesión.',
      )
    }
    setWorkspace(next)
  }
  return (
    <div className="workspace-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
        Saltar al contenido
      </a>
      <aside className="sidebar" aria-label="Navegación principal">
        <a className="brand" href={`#${navigation.find(n => canAccess(n.view, role))!.path}`}>
          <span className="brand-symbol" aria-hidden="true">
            L
          </span>
          <span>
            Legajos
            <span className="brand-subtitle">
              UNIVERSIDAD NACIONAL DE PIURA
            </span>
          </span>
        </a>
        <div className="sidebar-caption">EVALUACIÓN DOCENTE</div>
        <nav className="sidebar-nav" aria-label="Casos de uso">
          {navigation.filter(item => item.view !== 'componentes' && canAccess(item.view, role)).map((item) => (
            <a
              key={item.view}
              href={`#${item.path}`}
              className={`nav-link ${view === item.view ? 'is-active' : ''}`}
              aria-current={view === item.view ? 'page' : undefined}
            >
              <span className="nav-code">{item.code}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Select label="Perfil de trabajo" value={accountId} onChange={e => {
            const user = administration.value.users.find(u => u.id === e.target.value)!
            const nextRole = user.roles[0]
            setAccountId(user.id); setRole(nextRole)
            window.location.hash = `#${navigation.find(n => canAccess(n.view, nextRole))!.path}`
          }}>{administration.value.users.filter(u => u.active && u.roles.length).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</Select>
          {actor.roles.length > 1 && <Select label="Rol activo" value={role} onChange={e => { const nextRole = e.target.value as Role; setRole(nextRole); window.location.hash = `#${navigation.find(n => canAccess(n.view, nextRole))!.path}` }}>{actor.roles.map(r => <option key={r}>{r}</option>)}</Select>}
          <a
            href="#/sistema-visual"
            className={`nav-link ${view === 'componentes' ? 'is-active' : ''}`}
            aria-current={view === 'componentes' ? 'page' : undefined}
          >
            <span className="nav-code">UI</span>
            <span>Sistema visual</span>
          </a>
          <div className="sidebar-person">
            <span className="avatar" aria-hidden="true">
              {role === 'Docente' ? 'AT' : role === 'Administrador' ? 'AD' : 'CE'}
            </span>
            <div>
              <strong>
                {actor.name}
              </strong>
              <span>
                {role}
              </span>
            </div>
          </div>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <p>
            <span className="ui-muted">Legajos</span>
            <span aria-hidden="true"> / </span>
            {role === 'Administrador' ? 'Administración' : isTeacherView ? 'Portal docente' : 'Evaluación docente'}
          </p>
        </header>
        <main id="main-content" className="workspace-content" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                {view === 'componentes'
                  ? 'GUÍA DEL EQUIPO'
                  : role === 'Administrador' ? 'ADMINISTRACIÓN' : isTeacherView
                    ? 'CONSULTA PERSONAL'
                    : 'COMITÉ DE EVALUACIÓN'}
              </p>
              <h1 ref={titleRef} tabIndex={-1}>
                {active.title}
              </h1>
              <p className="ui-muted">{active.description}</p>
            </div>
            <span className="process-label">UNP / 2026</span>
          </div>
          {storageNotice && <Notice tone="warning">{storageNotice}</Notice>}
          {administration.notice && <Notice tone="warning">{administration.notice}</Notice>}
          {!permitted ? <Notice tone="warning">Tu perfil no tiene permiso para acceder a esta función. Selecciona una opción de tu menú.</Notice> : view === 'componentes' ? (
            <ComponentCatalog />
          ) : view === 'consulta-resultados' || view === 'resultados' ? (
            <ResultsConsultation key={`${actor.id}-${view}`} actor={actor} workspace={workspace} scores={gradebook.value.scores} records={records} />
          ) : adminNavigation.some(n => n.view === view) ? (
            <AdminScreens view={view as AdminView} state={administration.value} save={administration.save} actor={actor} />
          ) : isRecordView ? (
            view === 'consulta' ? <AssignedRecords workspace={workspace} recordStore={{ ...recordStore, value: records }} />
              : view === 'calificacion' ? <Grading gradebook={sharedGrades} records={records} workspace={workspace} />
                : actor.teacherId === 'D-001' ? <TeacherRecords key={view} view={view as RecordView} workspace={workspace} recordStore={sharedRecords} /> : <Notice>Tu cuenta no tiene un legajo editable vinculado en este espacio de trabajo.</Notice>
          ) : (
            <div className="ui-stack page-sections">
              <TeacherSearch selected={teacherId} onSelect={setTeacherId} />
              <TeacherSummary teacher={teacher} workspace={workspace} />
              {view === 'informes' && <RecordDocuments teacherId={teacher.id} records={records} workspace={workspace} />}
              {view === 'documentos' && (
                <DocumentReview
                  key={teacher.id}
                  teacher={teacher}
                  workspace={workspace}
                  commit={commit}
                />
              )}
              {view === 'recomendaciones' && (
                <Recommendations
                  key={teacher.id}
                  teacher={teacher}
                  workspace={workspace}
                  commit={commit}
                />
              )}
              {view === 'informes' && (
                <Reports
                  key={teacher.id}
                  teacher={teacher}
                  workspace={workspace}
                  commit={commit}
                />
              )}
            </div>
          )}
          <footer className="workspace-footer">
            <span>Legajos · Universidad Nacional de Piura</span>
          </footer>
        </main>
      </div>
    </div>
  )
}
export default App
