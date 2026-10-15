import { useState } from 'react'
import { Button, EmptyState, Notice, Panel } from '../../components/ui'
import { EvaluationResults } from '../evaluation/EvaluationResults'
import { ScoresTable } from '../evaluation/shared'
import { allEvidence, number, teachers, totalScore } from '../evaluation/model'
import type { Workspace } from '../evaluation/model'
import type { Account } from './model'
import type { Records } from '../records/model'
import { RecordDocuments } from '../records/TeacherRecords'

export function ResultsConsultation({ actor, workspace, scores, records }: { actor: Account; workspace: Workspace; scores: Record<string, number[]>; records: Records }) {
  const [open, setOpen] = useState(false)
  const [legajoOpen, setLegajoOpen] = useState(false)
  const teacher = teachers.find(t => t.id === actor.teacherId)
  if (!actor.active || !actor.roles.includes('Docente')) return <Notice tone="warning">No tienes permiso para consultar esta evaluación.</Notice>
  if (!teacher) return <EmptyState title="Sin legajo vinculado">Solicita a administración que vincule tu cuenta con tu registro docente.</EmptyState>
  if (!legajoOpen) return <Panel className="ui-stack"><h2>Mi legajo docente</h2><p>{teacher.name} · {teacher.department}</p><Button onClick={() => setLegajoOpen(true)}>Abrir mi legajo</Button></Panel>
  const dossier = <RecordDocuments teacherId={teacher.id} records={records} workspace={workspace} />
  if (!teacher.complete) return <div className="ui-stack">{dossier}<Notice>Tu evaluación se encuentra en curso. Los resultados todavía no están disponibles.</Notice></div>
  const current = { ...teacher, scores: scores[teacher.id] ?? teacher.scores }
  if (teacher.id === 'D-001') return <div className="ui-stack">{dossier}<EvaluationResults teacher={current} workspace={workspace} /></div>
  const total = totalScore(current.scores)
  return <div className="ui-stack">{dossier}<Panel className="ui-stack"><h2>{teacher.name} · Mi evaluación</h2><p>{teacher.department} · {teacher.category}</p><p>Total: <strong>{number(total)} / 100</strong> · {total >= 55 ? 'Alcanza el mínimo de 55' : 'No alcanza el mínimo de 55'}</p><Notice>El puntaje no equivale a una resolución de ratificación o promoción.</Notice><Button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="consultation-details">{open ? 'Ocultar detalle' : 'Consultar evaluación y detalle'}</Button>{open && <div id="consultation-details" className="ui-stack"><ScoresTable scores={current.scores} />{allEvidence(workspace).filter(item => item.teacherId === teacher.id).map(item => <details key={item.id}><summary>{item.title}</summary><p>{item.detail}</p>{workspace.validations.filter(v => v.evidenceId === item.id).map(v => <p key={v.id}>{v.verdict}: {v.justification}</p>)}</details>)}</div>}</Panel></div>
}
