import { useState } from 'react'
import { href } from '../../app/navigation'
import { Button, Checkbox, Notice, Panel, Select } from '../../components/ui'
import type { Process } from '../admin/model'
import type { Teacher } from '../evaluation/model'
import { date, rubric } from '../evaluation/model'
import type { Records } from './model'
import { missingRubrics, presentationIssues } from './model'

export function Presentation({ records, save, teacher, processes }: { records: Records; save: (next: Records) => void; teacher: Teacher; processes: Process[] }) {
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const missing = missingRubrics(records)
  const [processId, setProcessId] = useState(records.processId ?? '')
  const process = processes.find(p => p.id === processId)
  const eligible = processes.filter(p => p.faculty === teacher.faculty && p.status === 'Abierta')
  const hasFiles = records.merits.some(m => m.files.length > 0)
  return <Panel className="ui-stack" aria-labelledby="presentation-title">
    <h2 id="presentation-title">Resumen de presentación</h2>
    <dl className="metadata-grid">
      <div>
        <dt>Docente</dt>
        <dd>{teacher.name}
        </dd>
      </div>
      <div>
        <dt>Facultad</dt>
        <dd>{teacher.faculty}
        </dd>
      </div>
      <div>
        <dt>Méritos registrados</dt>
        <dd>{records.merits.length}
        </dd>
      </div>
      <div>
        <dt>Evidencias adjuntas</dt>
        <dd>{records.merits.filter(m => m.files.length > 0).length}
        </dd>
      </div>
    </dl>
    {records.presented ? <>
      <Notice tone="success">Presentación registrada: {date(records.presented)}. Convocatoria {process?.code ?? records.processId}.</Notice>
      <a href={href('estado')}>Consultar seguimiento</a>
    </> : <>
      <Select label="Convocatoria de mi facultad" required value={processId} onChange={e => { setProcessId(e.target.value); setReviewed(false); setConfirmed(false) }}>
        <option value="">Seleccionar convocatoria</option>{eligible.map(p => <option value={p.id} key={p.id}>{p.code} · {p.type} · {p.start} a {p.end}
        </option>)}
      </Select>
      {!eligible.length && <Notice tone="warning">No hay convocatorias abiertas para tu facultad.</Notice>}
      <Button variant="secondary" onClick={() => setReviewed(true)}>Comprobar documentación</Button>
      {reviewed && <>
        <Notice tone={missing.length ? 'warning' : 'success'}>{missing.length ? 'Estos rubros aún no tienen evidencia. Comprueba cuáles corresponden a tu postulación; puedes presentar con faltantes si adjuntaste al menos un documento.' : 'Todos los rubros documentales tienen al menos una evidencia.'}
        </Notice>
        {missing.length > 0 && <ul className="list-disc pl-6">{missing.map(i => <li key={i}>{rubric[i][0]}
        </li>)}
        </ul>}
        <p className="ui-muted">La clase magistral y entrevista son registradas por la comisión. La recepción no implica aprobación de los méritos.</p>
        <Checkbox label={<> He revisado el resumen y confirmo la presentación de mi legajo. </>} checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
        <Button disabled={!confirmed || presentationIssues(records, processes, processId, teacher.faculty).length > 0} onClick={() => {
          try { save({ ...records, processId, presented: new Date().toISOString() }); setError('') }
          catch (cause) { setError((cause as Error).message) }
        }}>Confirmar presentación</Button>
        {error && <Notice tone="danger">{error}</Notice>}
        {!hasFiles && <Notice tone="warning">Adjunta al menos una evidencia antes de presentar el legajo.</Notice>}
      </>}
      <a href={href('registro')}>Volver a mis méritos</a>
    </>}
  </Panel>
}

