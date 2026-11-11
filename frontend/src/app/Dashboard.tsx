import { useSession } from '../auth/context'
import { ActionLink, Badge, Panel } from '../components/ui'
import { date, latestRecommendation, number, totalScore } from '../features/evaluation/model'
import type { RouteId } from './navigation'
import { href } from './navigation'
import type { ApplicationState } from './state'
import { assignedTeachers, currentTeacher } from './state'

export function Dashboard({ state }: { state: ApplicationState }) {
  const { actor, role } = useSession()
  const teacher = actor.teacherId ? currentTeacher(state, actor.teacherId) : null
  const record = teacher ? state.records[teacher.id] : null
  const assigned = assignedTeachers(actor, state).filter(t => state.records[t.id]?.presented)
  const pending = record?.observations.filter(o => !o.resolved).length ?? 0
  const stats = role === 'Docente' ? [
    ['Méritos registrados', record?.merits.length ?? 0], ['Observaciones por resolver', pending], ['Estado', teacher?.complete ? 'Evaluación concluida' : record?.presented ? 'Presentado' : 'En preparación'],
  ] : role === 'Administrador' ? [
    ['Usuarios activos', state.administration.users.filter(u => u.active).length], ['Convocatorias abiertas', state.administration.processes.filter(p => p.status !== 'Cerrada').length], ['Versiones de tabla', state.administration.tables.length],
  ] : [
    ['Legajos recibidos', assigned.length], ['En evaluación', assigned.filter(t => !currentTeacher(state, t.id)?.complete).length], ['Informes generados', state.workspace.reports.filter(r => assigned.some(t => t.id === r.teacherId)).length],
  ]
  return <div className="ui-stack page-sections">
    <Panel glass className="welcome-panel">
      <div>
        <p className="eyebrow">{role === 'Docente' ? 'PORTAL DOCENTE' : role === 'Administrador' ? 'ADMINISTRACIÓN' : 'COMISIÓN EVALUADORA'}
        </p>
        <h2>Hola, {role === 'Docente' ? actor.name.split(' ')[0] : role === 'Administrador' ? 'equipo de administración' : 'comisión'}.</h2>
        <p className="ui-muted">{role === 'Docente' ? 'Mantén tu información al día y sigue el avance de tu evaluación.' : role === 'Administrador' ? 'Organiza las cuentas y las convocatorias del sistema.' : `Revisa los legajos de ${actor.department ?? 'tu departamento'} y continúa las evaluaciones pendientes.`}
        </p>
      </div>
      {teacher && <Badge tone="info">Facultad de {teacher.faculty}</Badge>}
    </Panel>
    <div className="dashboard-stats">{stats.map(([label, value]) => <Panel key={label}>
      <p className="ui-muted">{label}
      </p>
      <strong className="stat-value">{value}
      </strong>
    </Panel>)}
    </div>
    {role === 'Docente' && teacher && record && <>
      <Panel className="ui-stack">
        <div className="section-heading">
          <h2>Tu siguiente paso</h2>
          <Badge tone={teacher.complete ? 'success' : pending ? 'warning' : 'info'}>{teacher.complete ? 'Evaluación concluida' : pending ? 'Requiere atención' : 'En preparación'}
          </Badge>
        </div>
        <p>{teacher.complete ? `Tu puntaje registrado es ${number(totalScore(teacher.scores))} de 100. Consulta el detalle y la recomendación publicada.` : pending ? 'La comisión ha registrado observaciones. Revisa el detalle y prepara tu respuesta.' : record.presented ? 'Tu legajo fue recibido. Puedes consultar su seguimiento mientras la comisión realiza la evaluación.' : 'Completa tus méritos y revisa el resumen antes de presentar tu legajo.'}
        </p>
        <ActionLink variant="primary" className="action-link" href={href(teacher.complete ? 'resultados' : pending ? 'subsanacion' : record.presented ? 'estado' : 'registro')}>{teacher.complete ? 'Ver mis resultados' : pending ? 'Revisar observaciones' : record.presented ? 'Ver seguimiento' : 'Continuar mi legajo'}
        </ActionLink>
      </Panel>
      <Panel className="ui-stack">
        <h2>Mi expediente</h2>
        <p>
          <strong>{teacher.name}
          </strong> · {teacher.id}
        </p>
        <p className="ui-muted">{teacher.faculty} · {teacher.category} · {teacher.process}
        </p>
        <ol className="progress-list">{[['Preparación del legajo', true], ['Presentación', !!record.presented], ['Evaluación de la comisión', teacher.complete], ['Publicación de resultados', !!state.workspace.publications?.[teacher.id]]].map(([label, done]) => <li key={String(label)}>
          <Badge tone={done ? 'success' : 'neutral'}>{done ? 'Registrado' : 'Pendiente'}
          </Badge>
          <span>{label}
          </span>
        </li>)}
        </ol>
      </Panel>
    </>}
    {role === 'Comisión de Evaluación' && <Panel className="ui-stack">
      <div className="section-heading">
        <h2>Expedientes de tu comisión</h2>
        <a href={href('consulta')}>Ver todos los legajos</a>
      </div>{assigned.map(t => {
        const current = currentTeacher(state, t.id); return <div className="dashboard-row" key={t.id}>
          <div>
            <strong>{t.name}
            </strong>
            <p className="ui-muted">{t.category} · {latestRecommendation(state.workspace, t.id) ? 'Recomendación registrada' : current?.complete ? 'Listo para recomendar' : 'Revisión pendiente'}
            </p>
          </div>
          <ActionLink variant="secondary" href={href(current?.complete ? 'recomendaciones' : 'documentos', t.id)}>Abrir expediente</ActionLink>
        </div>
      })}{!assigned.length && <p>No hay legajos presentados en tu departamento.</p>}
    </Panel>}
    {role === 'Administrador' && <div className="dashboard-stats">{[['usuarios', 'Usuarios y roles', 'Registra cuentas y administra sus permisos.'], ['procesos', 'Convocatorias', 'Organiza períodos, facultades y estados.'], ['tabla', 'Tabla de calificaciones', 'Consulta criterios y configura nuevas versiones.']].map(([route, title, description]) => <Panel key={route} className="ui-stack">
      <h2>{title}
      </h2>
      <p className="ui-muted">{description}
      </p>
      <a href={href(route as RouteId)}>Abrir {title.toLowerCase()}</a>
    </Panel>)}
    </div>}
    {role !== 'Docente' && <Panel className="ui-stack">
      <h2>Actividad reciente</h2>{state.administration.activity.filter(a => role === 'Administrador' || a.actor === actor.name).slice(-3).reverse().map(a => <div key={a.id}>
        <strong>{a.operation}
        </strong>
        <p className="ui-muted">{a.object} · {date(a.at)}
        </p>
      </div>)}
      <a href={href('actividad')}>Consultar actividad</a>
    </Panel>}

  </div>
}
