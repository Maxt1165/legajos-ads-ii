import { useState } from 'react'
import { href } from '../../app/navigation'
import { AttachmentList } from '../../components/files/AttachmentList'
import { ActionLink, Badge, Button, ButtonGroup, EmptyState, Input, Panel, Select } from '../../components/ui'
import { normalizeText } from '../../lib/text'
import type { Teacher, Workspace } from '../evaluation/model'
import { getEvidence, latestValidation, rubric, shortDate, verdictLabels } from '../evaluation/model'
import type { Records } from './model'

export function AssignedRecords({ workspace, records, assigned }: { workspace: Workspace; records: Record<string, Records>; assigned: Teacher[] }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  const [rubricIndex, setRubricIndex] = useState(-1)
  const matches = assigned.filter(t => normalizeText(`${t.name} ${t.id}`).includes(normalizeText(query.trim())))
  const teacher = matches.find(t => t.id === selected)
  const docs = getEvidence(workspace).filter(item => item.teacherId === teacher?.id && (rubricIndex === -1 || item.rubricIndex === rubricIndex))
  return <div className="ui-stack page-sections">
    <Panel className="ui-stack">
      <div className="section-heading">
        <h2>Expedientes recibidos</h2>
        <Badge>{matches.length} legajos</Badge>
      </div>
      <Input label="Nombre o código del docente" type="search" value={query} onChange={e => setQuery(e.target.value)} />
      {matches.map(t => <div className="dashboard-row" key={t.id}>
        <div>
          <strong>{t.name}
          </strong>
          <p className="ui-muted">{t.id} · {t.category} · {records[t.id].merits.length} méritos</p>
        </div>
        <ButtonGroup label={`Abrir legajo de ${t.name}`}>
          <Button variant="secondary" onClick={() => { setSelected(t.id); setRubricIndex(-1) }}>Consultar documentos</Button>
          <ActionLink variant="primary" href={href('documentos', t.id)}>Abrir expediente</ActionLink>
        </ButtonGroup>
      </div>)}
      {!matches.length && <EmptyState title="Sin legajos para esta búsqueda">
        <p>Prueba con otro nombre. Solo aparecen los legajos presentados de tu departamento.</p>
        <Button variant="ghost" onClick={() => setQuery('')}>Limpiar búsqueda</Button>
      </EmptyState>}
    </Panel>{teacher && <Panel className="ui-stack">
      <div className="section-heading">
        <h2>{teacher.name}
        </h2>
        <Button variant="ghost" onClick={() => setSelected('')}>Cerrar consulta</Button>
      </div>
      <p>{teacher.faculty} · {teacher.process}
      </p>
      <Select label="Filtrar documentación por rubro" value={rubricIndex} onChange={e => setRubricIndex(Number(e.target.value))}>
        <option value={-1}>Todos los rubros</option>{rubric.map(([name], i) => <option value={i} key={name}>{name}
        </option>)}
      </Select>
      {docs.map(item => {
        const validation = latestValidation(workspace, item.id); return <Panel className="ui-stack" key={item.id}>
          <h3>{item.title}
          </h3>
          <p>{item.description}
          </p>
          <p className="ui-muted">{item.issuer} · {shortDate(item.issued)} · v{item.version ?? 1}
          </p>
          <Badge tone={validation?.verdict === 'aprobado' ? 'success' : 'warning'}>{validation ? verdictLabels[validation.verdict] : 'Pendiente de revisión'}
          </Badge>
          <details>
            <summary>Consultar documento y observaciones</summary>
            <p>{item.detail}
            </p>
            <p>{validation?.justification}
            </p>{item.content && <AttachmentList files={[{ id: item.id, name: item.fileName ?? `${item.title}.pdf`, content: item.content, version: item.version ?? 1, date: item.issued }]} />}
          </details>
        </Panel>
      })}
      {!docs.length && <EmptyState title="Sin documentación en este rubro">Selecciona otro rubro para continuar.</EmptyState>}
    </Panel>}
  </div>
}
