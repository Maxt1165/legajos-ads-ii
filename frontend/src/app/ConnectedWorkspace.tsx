import { useCallback } from 'react'
import type { Api } from '../api/client'
import { ComponentCatalog } from '../ComponentCatalog'
import { useSession } from '../auth/context'
import { WorkspaceLayout } from '../components/layout/WorkspaceLayout'
import { ActionLink, Badge, Button, EmptyState, Notice, Panel } from '../components/ui'
import { ConnectedScreen } from '../features/connected/WorkspaceScreens'
import { ConnectedUsers } from '../features/admin/ConnectedUsers'
import { canAccess } from '../features/admin/model'
import { useRemote } from '../hooks/useRemote'
import { shortDate } from '../lib/format'
import { href, routes } from './navigation'
import { useWorkspaceNavigation } from './useWorkspaceNavigation'

function AccountOverview({ api }: { api: Api }) {
  const users = useRemote(api.usuarios)
  const teachers = useRemote(api.docentes)
  const roles = useRemote(api.roles)
  const sources = [users, teachers, roles]
  return <div className="ui-stack">
    {sources.some(source => source.loading) && <Notice>Cargando resumen de cuentas…</Notice>}
    {sources.some(source => source.error) && <div className="ui-stack">
      <Notice tone="danger">{sources.find(source => source.error)?.error}</Notice>
      <Button variant="secondary" onClick={() => sources.forEach(source => { if (source.error) source.reload() })}>Reintentar resumen</Button>
    </div>}
    <div className="dashboard-stats">
      {users.data && <Panel><p className="ui-muted">Usuarios activos</p><strong className="stat-value">{users.data.filter(user => user.activo).length}</strong></Panel>}
      {teachers.data && <Panel><p className="ui-muted">Docentes registrados</p><strong className="stat-value">{teachers.data.length}</strong></Panel>}
      {roles.data && <Panel><p className="ui-muted">Roles disponibles</p><strong className="stat-value">{roles.data.length}</strong></Panel>}
    </div>
    <Panel className="ui-stack"><h2>Usuarios y roles</h2><p>Registra cuentas, vincula docentes y administra el acceso al sistema.</p>
      <ActionLink variant="primary" href={href('usuarios')}>Administrar usuarios</ActionLink>
    </Panel>
  </div>
}

function TeacherOverview({ api, teacherId }: { api: Api; teacherId: string }) {
  const load = useCallback(async () => {
    const [docentes, departamentos] = await Promise.all([
      api.all('docentes'),
      api.all('departamentos').catch(() => []),
    ])
    return { docentes, departamentos }
  }, [api])
  const remote = useRemote(load)
  const doc = remote.data?.docentes.find(d => String(d.id) === teacherId)
  const dept = doc ? remote.data?.departamentos.find(dep => Number(dep.id) === Number(doc.id_departamento)) : undefined
  return (
    <Panel className="ui-stack">
      <h2>Tus datos</h2>
      {remote.loading && <Notice>Cargando datos del docente…</Notice>}
      {remote.error && <Notice tone="danger">{remote.error}</Notice>}
      {doc && (
        <dl className="remote-details remote-details--3cols">
          <div><dt>Nombre completo</dt><dd>{String(doc.nombres ?? '')} {String(doc.apellidos ?? '')}</dd></div>
          <div><dt>Categoría</dt><dd><Badge tone="info">{String(doc.categoria ?? 'Sin registrar')}</Badge></dd></div>
          <div><dt>Fecha de nombramiento</dt><dd>{doc.fecha_nombramiento ? shortDate(String(doc.fecha_nombramiento)) : 'Sin registrar'}</dd></div>
          <div><dt>Modalidad</dt><dd>{String(doc.modalidad ?? 'Sin registrar')}{doc.regimen ? ` · ${String(doc.regimen)}` : ''}</dd></div>
          <div><dt>Departamento</dt><dd>{dept ? String(dept.nombre) : 'Sin registrar'}</dd></div>
          <div><dt>DNI</dt><dd>{String(doc.dni ?? '')}</dd></div>
        </dl>
      )}
    </Panel>
  )
}

/** Entrada de producción: solo consume capacidades publicadas por el servidor actual. */
export function ConnectedWorkspace({ api }: { api: Api }) {
  const { actor, role, signOut } = useSession()
  const { route, mobileMenu, setMobileMenu, titleRef } = useWorkspaceNavigation()
  const active = routes.find(value => value.id === route.id)
  function content() {
    if (!route.id) return <EmptyState title="Esta página no existe"><a href={href('inicio')}>Volver al inicio</a></EmptyState>
    if (!canAccess(route.id, role)) return <EmptyState title="Esta función corresponde a otro perfil"><a href={href('inicio')}>Ir a mi inicio</a></EmptyState>
    if (route.id === 'componentes') return <ComponentCatalog />
    if (route.id === 'usuarios') return <ConnectedUsers api={api} />
    if (route.id !== 'inicio') return <ConnectedScreen key={route.id} api={api} route={route.id} />
    return <div className="ui-stack page-sections">
      {role === 'Administrador' ? (
        <AccountOverview api={api} />
      ) : (
        <>
          {actor.teacherId && <TeacherOverview api={api} teacherId={actor.teacherId} />}
          <Panel className="ui-stack"><h2>{role === 'Docente' ? 'Mi expediente' : 'Evaluación de expedientes'}</h2><p>{role === 'Docente' ? 'Registra tus méritos, presenta el legajo y consulta las observaciones y resultados.' : 'Revisa los expedientes asignados, valida la documentación y registra las calificaciones.'}</p><ActionLink href={href(role === 'Docente' ? 'registro' : 'consulta')}>Abrir espacio de trabajo</ActionLink></Panel>
        </>
      )}
    </div>
  }
  return <WorkspaceLayout actor={actor} role={role} view={route.id} menuActive={route.id} active={active}
    mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} titleRef={titleRef} notice="" pendingObservations={0} signOut={signOut}>
    {content()}
  </WorkspaceLayout>
}
