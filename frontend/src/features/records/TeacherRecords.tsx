import { href } from '../../app/navigation'
import { Badge, Notice, Panel } from '../../components/ui'
import type { Process } from '../admin/model'
import type { Teacher, Workspace } from '../evaluation/model'
import { date, shortDate } from '../evaluation/model'
import type { Records, RecordView } from './model'
import { recordEditingAccess } from './model'

import { MeritEditor } from './MeritEditor'
import { Observations } from './Observations'
import { Presentation } from './Presentation'
export type RecordStore = { value: Records; save: (next: Records) => void; notice: string }
export function TeacherRecords({ view, workspace, recordStore, teacher, processes, readOnly = false }: { view: RecordView; workspace: Workspace; recordStore: RecordStore; teacher: Teacher; processes: Process[]; readOnly?: boolean }) {
  const { value: records, save, notice } = recordStore
  const process = processes.find(item => item.id === records.processId)
  const editingAccess = recordEditingAccess(processes, teacher.faculty)
  return <div className="ui-stack page-sections">
    <Panel glass className="ui-stack">
      <p className="eyebrow">MI EXPEDIENTE · {teacher.id}
      </p>
      <h2>{teacher.name}
      </h2>
      <p className="ui-muted">Facultad de {teacher.faculty} · Departamento de {teacher.department} · {teacher.category}
      </p>
      <Badge tone={teacher.complete ? 'success' : records.presented ? 'info' : 'neutral'}>{teacher.complete ? 'Evaluación concluida' : records.presented ? 'Legajo presentado' : 'En preparación'}
      </Badge>
      {process && <dl className="metadata-grid">
        <div><dt>Convocatoria</dt><dd>{process.code} · {process.status}</dd></div>
        <div><dt>Período de convocatoria</dt><dd>{shortDate(process.start)} al {shortDate(process.end)}</dd></div>
      </dl>}
    </Panel>
    {notice && <Notice tone="warning">{notice}
    </Notice>}{readOnly && view !== 'registro' && <Notice>La convocatoria está cerrada. Puedes consultar tu expediente.</Notice>}
    {view === 'registro' && <MeritEditor records={records} save={save} access={editingAccess} />}
    {view === 'presentacion' && <Presentation records={records} save={save} teacher={teacher} processes={processes} />}
    {view === 'estado' && <Panel className="ui-stack">
      <h2>Historial del expediente</h2>
      <ol className="progress-list">
        <li>
          <Badge>Preparación</Badge>{records.merits.length} méritos registrados</li>{records.presented && <li>
            <Badge tone="info">Presentación</Badge>{date(records.presented)}
          </li>}{records.observations.map(o => <li key={o.id}>
            <Badge tone={o.resolved ? 'success' : 'warning'}>{o.resolved ? 'Revisada' : 'Observación'}
            </Badge>{o.title}
          </li>)}{teacher.evaluatedAt && <li>
            <Badge tone="success">Evaluación concluida</Badge>{date(teacher.evaluatedAt)}
          </li>}{workspace.publications?.[teacher.id] && <li>
            <Badge tone="success">Resultados publicados</Badge>
            <a href={href('resultados')}>Ver mis resultados</a>
          </li>}
      </ol>
    </Panel>}
    {(view === 'estado' || view === 'subsanacion') && <Observations records={records} save={save} correction={view === 'subsanacion'} locked={readOnly} />}
  </div>
}

