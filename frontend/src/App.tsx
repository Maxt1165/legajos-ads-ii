import { useEffect, useRef, useState } from 'react'
import { Notice } from './components/ui'
import { ComponentCatalog } from './ComponentCatalog'
import { DocumentReview } from './features/evaluation/DocumentReview'
import { EvaluationResults } from './features/evaluation/EvaluationResults'
import { Recommendations } from './features/evaluation/Recommendations'
import { Reports } from './features/evaluation/Reports'
import { TeacherSearch, TeacherSummary } from './features/evaluation/shared'
import {
  loadWorkspace,
  storageKey,
  studentTeacherId,
  teachers,
} from './features/evaluation/model'
import type { View, Workspace } from './features/evaluation/model'
import './styles/workbench.css'

const navigation: {
  view: View
  code: string
  label: string
  title: string
  description: string
  path: string
}[] = [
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
  const [workspace, setWorkspace] = useState(loaded.workspace)
  const [storageNotice, setStorageNotice] = useState(loaded.notice)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const active = navigation.find((item) => item.view === view)!
  const teacher = teachers.find(
    (t) => t.id === (view === 'resultados' ? studentTeacherId : teacherId),
  )!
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
    const next = update(workspace)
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
        <a className="brand" href="#/validar-documentacion">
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
          {navigation.slice(0, 4).map((item) => (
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
              {view === 'resultados' ? 'AT' : 'CE'}
            </span>
            <div>
              <strong>
                {view === 'resultados'
                  ? 'Ana Torres Vásquez'
                  : 'Comité evaluador'}
              </strong>
              <span>
                {view === 'resultados'
                  ? 'Vista del docente'
                  : 'Oficina de Personal'}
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
            {view === 'resultados' ? 'Portal docente' : 'Evaluación docente'}
          </p>
        </header>
        <main id="main-content" className="workspace-content" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                {view === 'componentes'
                  ? 'GUÍA DEL EQUIPO'
                  : view === 'resultados'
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
          {view === 'componentes' ? (
            <ComponentCatalog />
          ) : (
            <div className="ui-stack page-sections">
              {view !== 'resultados' && (
                <TeacherSearch selected={teacherId} onSelect={setTeacherId} />
              )}
              <TeacherSummary teacher={teacher} workspace={workspace} />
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
              {view === 'resultados' && (
                <EvaluationResults teacher={teacher} workspace={workspace} />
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
