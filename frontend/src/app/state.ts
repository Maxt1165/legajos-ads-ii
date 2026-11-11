import type { Account, Administration, Role } from '../features/admin/model.ts'
import { audit, createEmptyAdministration, isAdministration } from '../features/admin/model.ts'
import { normalizeAdministration, validAdministrationRelations } from '../features/admin/relations.ts'
import type { Evidence, Teacher, Workspace } from '../features/evaluation/model.ts'
import { createEmptyWorkspace, getEvidence, isWorkspace, latestValidation } from '../features/evaluation/model.ts'
import { groupDocumentObservations } from '../features/records/corrections.ts'
import { documentVersionId, evaluationIdFor, synchronizeDocumentStore } from '../features/records/documents.ts'
import type { Gradebook } from '../features/records/gradingModel.ts'
import { isGradebook } from '../features/records/gradingModel.ts'
import type { Records } from '../features/records/model.ts'
import { isRecords } from '../features/records/model.ts'

export type ApplicationState = { version: 2; teachers: Teacher[]; records: Record<string, Records>; workspace: Workspace; gradebook: Gradebook; administration: Administration }

export function documentsFromRecords(records: ApplicationState['records'], teachers: Teacher[]): Evidence[] {
  return teachers.flatMap(teacher => {
    const record = records[teacher.id]
    if (!record?.presented) return []
    return (record.presentedMerits ?? record.merits).filter(m => m.files.length > 0).map(merit => {
      const correction = record.observations.findLast(o => o.evidenceId === merit.id && o.sent && (o.correction || o.files.length))
      const attachment = correction?.files.at(-1) ?? merit.files.at(-1)!
      const history = [...merit.files, ...record.observations.filter(o => o.evidenceId === merit.id && o.sent).flatMap(o => o.files)]
      const versions = [...new Map(history.map(file => [file.id, { ...file, id: documentVersionId(merit.id, file.id) }])).values()]
      const file = { ...attachment, id: documentVersionId(merit.id, attachment.id) }
      return { id: merit.id, teacherId: teacher.id, title: merit.description, rubricIndex: merit.rubric, issuer: merit.institution, issued: merit.date, description: merit.subitem, detail: correction ? `${merit.description}\nSubsanación: ${correction.correction}` : `${merit.description}. ${merit.quantity || 'Evidencia del legajo docente'}.`, content: attachment.content, fileName: attachment.name, version: attachment.version,
        file, previousFiles: versions.filter(version => version.id !== file.id), ...(record.postulation ? { evaluationId: evaluationIdFor(record.postulation.id) } : {}) }
    })
  })
}

export function isApplicationState(value: unknown): value is ApplicationState {
  if (!value || typeof value !== 'object') return false
  const state = value as ApplicationState
  const teachers = state.teachers
  try {
    return state.version === 2 && Array.isArray(teachers) && !!state.records && teachers.every(t => isRecords(state.records[t.id])) && isWorkspace(state.workspace) && !!state.workspace.evaluations && teachers.every(t => { const e = state.workspace.evaluations?.[t.id]; return !!e && typeof e.complete === 'boolean' && (e.evaluatedAt === null || Number.isFinite(Date.parse(e.evaluatedAt))) }) && !!state.workspace.publications && Object.values(state.workspace.publications).every(v => Number.isFinite(Date.parse(v))) && isGradebook(state.gradebook) && isAdministration(state.administration) && validAdministrationRelations(state.administration, teachers) && state.administration.users.every(user => (!user.roles.includes('Docente') || teachers.some(t => t.id === user.teacherId)) && (!user.roles.includes('Comisión de Evaluación') || teachers.some(t => t.department === user.department)))
  } catch { return false }
}

export function currentTeacher(state: ApplicationState, id: string): Teacher | null {
  const teacher = state.teachers.find(t => t.id === id)
  if (!teacher) return null
  const evaluation = state.workspace.evaluations?.[id]
  return { ...teacher, complete: evaluation?.complete ?? teacher.complete, evaluatedAt: evaluation ? evaluation.evaluatedAt : teacher.evaluatedAt, scores: state.gradebook.scores[id] ?? teacher.scores }
}
export function assignedTeachers(actor: Account, state: ApplicationState) {
  if (state?.administration.members && state.administration.commissions) {
    if (!actor.active || !state.administration.users.some(user => user.id === actor.id && user.active && user.roles.includes('Comisión de Evaluación'))) return []
    const ids = new Set(state.administration.members.filter(member => member.userId === actor.id && member.active).map(member => member.commissionId))
    return state.teachers.filter(teacher => state.administration.commissions!.some(commission => ids.has(commission.id) && commission.teacherIds.includes(teacher.id) && commission.processId === state.records[teacher.id]?.processId))
  }
  return []
}
export function canEvaluate(actor: Account, role: Role, teacherId: string, state: ApplicationState) {
  return actor.active && role === 'Comisión de Evaluación' && actor.roles.includes(role) && assignedTeachers(actor, state).some(t => t.id === teacherId)
}

// Mantiene versiones, observaciones y documentos en una única transacción local.
export function syncWorkspace(state: ApplicationState): ApplicationState {
  const normalized = synchronizeDocumentStore(state.records, state.workspace.documentStore)
  const records = normalized.records
  const documents = documentsFromRecords(records, state.teachers)
  const evaluations = { ...state.workspace.evaluations }
  const administration = normalizeAdministration(state.administration)
  for (const [teacherId, record] of Object.entries(records)) {
    const commission = administration.commissions?.find(commission => commission.processId === record.processId && commission.teacherIds.includes(teacherId))
    if (record.postulation) evaluations[teacherId] = { ...(evaluations[teacherId] ?? { complete: false, evaluatedAt: null }), id: evaluationIdFor(record.postulation.id), postulationId: record.postulation.id, commissionId: commission?.id }
  }
  const validations = state.workspace.validations.map(validation => {
    const document = documents.find(doc => doc.id === validation.evidenceId)
    const version = normalized.store.versions.find(file => file.documentId === validation.evidenceId &&
      (validation.versionId ? file.id === validation.versionId || file.attachmentId === validation.versionId : file.version === (validation.evidenceVersion ?? 1)))
    return { ...validation, ...(version ? { versionId: version.id, evidenceVersion: version.version } : {}),
      ...(!validation.evaluationId && document?.evaluationId ? { evaluationId: document.evaluationId } : {}) }
  })
  const workspace = { ...state.workspace, documents, documentStore: normalized.store, validations, evaluations }
  for (const teacher of state.teachers) {
    const record = records[teacher.id]
    if (!record) continue
    const observations = [...record.observations]
    for (const doc of documents.filter(d => d.teacherId === teacher.id)) {
      const validation = latestValidation(workspace, doc.id)
      if (validation?.verdict === 'observado' && !observations.some(o => o.id === validation.id)) observations.push({ id: validation.id, evidenceId: doc.id, evidenceVersion: doc.version ?? 1, title: doc.title, detail: validation.justification, rubric: doc.rubricIndex, registered: validation.createdAt.slice(0, 10), deadline: validation.deadline ?? '', correction: '', files: [] })
      for (let i = 0; i < observations.length; i++) {
        const o = observations[i]
        if (o.evidenceId === doc.id && validation && (validation.verdict !== 'observado' || o.id !== validation.id)) observations[i] = { ...o, resolved: true }
      }
    }
    records[teacher.id] = groupDocumentObservations({ ...record, observations })
  }
  return { ...state, records, workspace, administration }
}

export function withAudit(state: ApplicationState, actor: Account, operation: string, object: string, reference?: { objectId?: string; objectType?: string }) {
  return syncWorkspace({ ...state, administration: audit(state.administration, actor.name, operation, object, { actorId: actor.id, ...reference }) })
}

export function closureIssues(state: ApplicationState, teacherId: string) {
  const issues: string[] = []
  if (!state.records[teacherId]?.presented) issues.push('El docente debe presentar su legajo.')
  const docs = getEvidence(state.workspace).filter(d => d.teacherId === teacherId)
  if (!docs.length || docs.some(d => !latestValidation(state.workspace, d.id) || latestValidation(state.workspace, d.id)?.verdict === 'observado')) issues.push('Completa la revisión documental y resuelve las observaciones.')
  if (!state.gradebook.exams[`${teacherId}-clase`] || !state.gradebook.exams[`${teacherId}-entrevista`]) issues.push('Registra la clase magistral y la entrevista.')
  return issues
}

export function createEmptyState(): ApplicationState {
  return {
    version: 2, teachers: [], records: {}, workspace: createEmptyWorkspace(),
    gradebook: { scores: {}, history: [], exams: {} }, administration: createEmptyAdministration(),
  }
}
