import { audit, initialAdministration, isAdministration } from '../features/admin/model.ts'
import type { Account, Administration, Role } from '../features/admin/model.ts'
import { evidence, getEvidence, initialWorkspace, isWorkspace, latestValidation, rubric, teachers } from '../features/evaluation/model.ts'
import type { Evidence, Teacher, Workspace } from '../features/evaluation/model.ts'
import { isRecords, migrateMeritItem, subitems } from '../features/records/model.ts'
import { resolveMeritItem } from '../features/records/items.ts'
import { documentVersionId, evaluationIdFor, synchronizeDocumentStore } from '../features/records/documents.ts'
import { normalizeAdministration, validAdministrationRelations } from '../features/admin/relations.ts'
import { groupDocumentObservations } from '../features/records/corrections.ts'
import type { Attachment, Records } from '../features/records/model.ts'
import { isGradebook } from '../features/records/gradingModel.ts'
import type { Gradebook } from '../features/records/gradingModel.ts'

export const demoStorageKey = 'legajos-demo-v2'
export type DemoState = { version: 2; records: Record<string, Records>; workspace: Workspace; gradebook: Gradebook; administration: Administration }

// Calendario exclusivamente de demostración: lunes a viernes, sin feriados.
export function demoDeadline(from = new Date(), days = 3) {
  const day = new Date(from.toLocaleDateString('en-CA', { timeZone: 'America/Lima' }) + 'T12:00:00-05:00')
  while (days > 0) { day.setUTCDate(day.getUTCDate() + 1); if (![0, 6].includes(day.getUTCDay())) days-- }
  return day.toISOString().slice(0, 10)
}

export function mockAttachment(label: string, version = 1): Attachment {
  const text = label.normalize('NFD').replace(/[^\x20-\x7E]/g, '').replace(/[()\\]/g, ' ')
  const stream = `BT /F1 18 Tf 50 740 Td (LEGAJOS - DOCUMENTACION ACADEMICA) Tj 0 -40 Td /F1 12 Tf (${text.slice(0, 85)}) Tj 0 -30 Td (Universidad Nacional de Piura - Facultad de Ingenieria Industrial.) Tj ET`
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]
  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  objects.forEach((object, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${object}\nendobj\n` })
  const xref = pdf.length
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return { id: crypto.randomUUID(), name: `${text.slice(0, 60)}.pdf`, version, date: new Date().toISOString(), content: `data:application/pdf;base64,${btoa(pdf)}` }
}

export function documentsFromRecords(records: DemoState['records']): Evidence[] {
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

export function createDemoState(): DemoState {
  const administration = structuredClone(initialAdministration)
  administration.processes.push({ ...administration.processes[0], id: 'P-CIENCIAS', code: '2026-II-C', faculty: 'Ciencias' })
  const records: DemoState['records'] = {}
  for (const teacher of teachers) {
    const original = evidence.filter(e => e.teacherId === teacher.id)
    const merits = rubric.flatMap(([name], index) => {
      if (index === 4 || (teacher.id === 'D-004' && index > 2)) return []
      const item = original.find(e => e.rubricIndex === index)
      return [{ id: item?.id ?? `${teacher.id}-${index + 1}`, rubric: index, subitem: index === 0 ? (teacher.id === 'D-001' ? 'Doctorado' : 'Maestría') : subitems[index][0], description: item?.title ?? name, date: item?.issued ?? '2026-08-20', institution: item?.issuer ?? 'Universidad Nacional de Piura', quantity: 'Mérito acreditado', files: [mockAttachment(`${teacher.name} - ${item?.title ?? name}`)] }]
    })
    records[teacher.id] = { merits: merits.map(migrateMeritItem), observations: [], processId: teacher.faculty === 'Ciencias' ? 'P-CIENCIAS' : 'P-2026', ...(teacher.id !== 'D-004' ? { presented: '2026-10-01T09:00:00-05:00' } : {}) }
  }
  const documents = documentsFromRecords(records)
  const validations = documents.filter(d => teachers.find(t => t.id === d.teacherId)?.complete).map(d => ({ id: `VAL-DEMO-${d.id}`, evidenceId: d.id, evidenceVersion: 1, verdict: 'aprobado' as const, justification: 'Documentación revisada por la comisión.', createdAt: '2026-10-14T15:30:00-05:00' }))
  const observation = { id: 'VAL-DEMO-OBS', evidenceId: 'D-003-03', verdict: 'observado' as const, justification: 'Adjunta la constancia de reconocimiento del trabajo de investigación.', createdAt: new Date().toISOString(), evidenceVersion: 1, deadline: demoDeadline() }
  records['D-003'].observations.push({ id: observation.id, evidenceId: observation.evidenceId, evidenceVersion: 1, title: 'Trabajo de investigación', detail: observation.justification, rubric: 2, registered: observation.createdAt.slice(0, 10), deadline: observation.deadline, correction: '', files: [] })
  const workspace: Workspace = { ...structuredClone(initialWorkspace), documents, validations: [...validations, observation], evaluations: Object.fromEntries(teachers.map(t => [t.id, { complete: t.complete, evaluatedAt: t.evaluatedAt }])), publications: { 'D-001': '2026-10-15T08:00:00-05:00', 'D-002': '2026-10-15T08:00:00-05:00' }, recommendations: [{ id: 'REC-2026-001', teacherId: 'D-001', kind: 'proponer-promocion', reason: 'Alcanza 77.1 puntos y cuenta con los requisitos de promoción verificados.', createdAt: '2026-10-14T18:00:00-05:00' }], reports: [] }
  const teacher = teachers[0]
  workspace.reports.push({ id: 'INF-2026-001', teacherId: teacher.id, teacherName: teacher.name, category: teacher.category, department: teacher.department, process: teacher.process, kind: 'final', title: 'Informe de evaluación docente', createdAt: '2026-10-14T18:30:00-05:00', complete: true, scores: [...teacher.scores], recommendation: workspace.recommendations[0], includeDetails: true, includeValidation: true, validations: documents.filter(d => d.teacherId === teacher.id).map(d => ({ title: d.title, status: 'Aprobado', justification: 'Evidencia documental revisada.' })) })
  const gradebook: Gradebook = { scores: {}, history: [], exams: {} }
  for (const t of teachers.filter(t => t.id !== 'D-004')) {
    gradebook.exams[`${t.id}-clase`] = { date: '2026-10-13', values: t.id === 'D-001' ? [.8, 2.6, 2.5, .8] : [.5, 2, 2, .5], observations: 'Clase magistral evaluada.' }
    gradebook.exams[`${t.id}-entrevista`] = { date: '2026-10-14', values: [t.id === 'D-001' ? 1.8 : t.id === 'D-002' ? 1 : 2], observations: 'Entrevista evaluada.' }
  }
  administration.activity = [{ id: 'ACT-DEMO', at: '2026-10-15T08:00:00-05:00', actor: 'Comisión de Ingeniería Informática', operation: 'Publicar resultados', object: 'Evaluación de Ana Torres Vásquez' }]
  return syncWorkspace({ version: 2, records, workspace, gradebook, administration })
}

export function isDemoState(value: unknown): value is DemoState {
  if (!value || typeof value !== 'object') return false
  const state = value as DemoState
  try {
    return state.version === 2 && !!state.records && teachers.every(t => isRecords(state.records[t.id])) && isWorkspace(state.workspace) && !!state.workspace.evaluations && teachers.every(t => { const e = state.workspace.evaluations?.[t.id]; return !!e && typeof e.complete === 'boolean' && (e.evaluatedAt === null || Number.isFinite(Date.parse(e.evaluatedAt))) }) && !!state.workspace.publications && Object.values(state.workspace.publications).every(v => Number.isFinite(Date.parse(v))) && isGradebook(state.gradebook) && isAdministration(state.administration) && validAdministrationRelations(state.administration) && state.administration.users.every(user => (!user.roles.includes('Docente') || teachers.some(t => t.id === user.teacherId)) && (!user.roles.includes('Comisión de Evaluación') || teachers.some(t => t.department === user.department)))
  } catch { return false }
}

export function currentTeacher(state: DemoState, id: string): Teacher {
  const teacher = teachers.find(t => t.id === id)!
  const evaluation = state.workspace.evaluations?.[id]
  return { ...teacher, complete: evaluation?.complete ?? teacher.complete, evaluatedAt: evaluation ? evaluation.evaluatedAt : teacher.evaluatedAt, scores: state.gradebook.scores[id] ?? teacher.scores }
}
export function assignedTeachers(actor: Account, state?: DemoState) {
  if (state?.administration.members && state.administration.commissions) {
    if (!actor.active || !state.administration.users.some(user => user.id === actor.id && user.active && user.roles.includes('Comisión de Evaluación'))) return []
    const ids = new Set(state.administration.members.filter(member => member.userId === actor.id && member.active).map(member => member.commissionId))
    return teachers.filter(teacher => state.administration.commissions!.some(commission => ids.has(commission.id) && commission.teacherIds.includes(teacher.id) && commission.processId === state.records[teacher.id]?.processId))
  }
  return teachers.filter(t => !!actor.department && t.department === actor.department)
}
export function canEvaluate(actor: Account, role: Role, teacherId: string, state?: DemoState) {
  return actor.active && role === 'Comisión de Evaluación' && actor.roles.includes(role) && assignedTeachers(actor, state).some(t => t.id === teacherId)
}

// Mantiene versiones, observaciones y documentos en una única transacción local.
export function syncWorkspace(state: DemoState): DemoState {
  const normalized = synchronizeDocumentStore(state.records, state.workspace.documentStore)
  const records = normalized.records
  const documents = documentsFromRecords(records)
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
  for (const teacher of teachers) {
    const record = records[teacher.id]
    const observations = [...record.observations]
    for (const doc of documents.filter(d => d.teacherId === teacher.id)) {
      const validation = latestValidation(workspace, doc.id)
      if (validation?.verdict === 'observado' && !observations.some(o => o.id === validation.id)) observations.push({ id: validation.id, evidenceId: doc.id, evidenceVersion: doc.version ?? 1, title: doc.title, detail: validation.justification, rubric: doc.rubricIndex, registered: validation.createdAt.slice(0, 10), deadline: validation.deadline ?? demoDeadline(new Date(validation.createdAt)), correction: '', files: [] })
      for (let i = 0; i < observations.length; i++) {
        const o = observations[i]
        if (o.evidenceId === doc.id && validation && (validation.verdict !== 'observado' || o.id !== validation.id)) observations[i] = { ...o, resolved: true }
      }
    }
    records[teacher.id] = groupDocumentObservations({ ...record, observations })
  }
  return { ...state, records, workspace, administration }
}

export function withAudit(state: DemoState, actor: Account, operation: string, object: string, reference?: { objectId?: string; objectType?: string }) {
  return syncWorkspace({ ...state, administration: audit(state.administration, actor.name, operation, object, { actorId: actor.id, ...reference }) })
}

export function closureIssues(state: DemoState, teacherId: string) {
  const issues: string[] = []
  if (!state.records[teacherId].presented) issues.push('El docente debe presentar su legajo.')
  const docs = getEvidence(state.workspace).filter(d => d.teacherId === teacherId)
  if (!docs.length || docs.some(d => !latestValidation(state.workspace, d.id) || latestValidation(state.workspace, d.id)?.verdict === 'observado')) issues.push('Completa la revisión documental y resuelve las observaciones.')
  if (!state.gradebook.exams[`${teacherId}-clase`] || !state.gradebook.exams[`${teacherId}-entrevista`]) issues.push('Registra la clase magistral y la entrevista.')
  return issues
}

/** Actualiza únicamente textos e identificadores iniciales; conserva los datos ingresados. */
export function migratePresentation(value: unknown): unknown {
  const replacements: Record<string, string> = {
    'Instituto de Investigación': 'Unidad de Investigación',
    'Ingeniería de Sistemas': 'Ingeniería Informática',
    'Comisión de Ingeniería de Sistemas': 'Comisión de Ingeniería Informática',
    'comision.sistemas@unp.edu.pe': 'comision.informatica@unp.edu.pe',
    'Registro de muestra': 'Mérito acreditado',
    'Evidencia de muestra revisada por la comisión.': 'Documentación revisada por la comisión.',
    'Alcanza 77.1 puntos y cuenta con los requisitos de promoción verificados en este escenario simulado.': 'Alcanza 77.1 puntos y cuenta con los requisitos de promoción verificados.',
    'Evidencia revisada en el escenario simulado.': 'Evidencia documental revisada.',
    'Clase magistral de muestra.': 'Clase magistral evaluada.',
    'Entrevista de muestra.': 'Entrevista evaluada.',
    'Publicar resultados de muestra': 'Publicar resultados',
    'INF-DEMO-ANA': 'INF-2026-001',
    'REC-DEMO-ANA': 'REC-2026-001',
  }
  function visit(node: unknown): unknown {
    if (typeof node === 'string') return replacements[node] ?? node
    if (Array.isArray(node)) return node.map(visit)
    if (!node || typeof node !== 'object') return node
    const result = Object.fromEntries(Object.entries(node).map(([key, entry]) => [key, visit(entry)]))
    if (result.itemId === undefined && typeof result.rubric === 'number' && typeof result.subitem === 'string' && typeof result.id === 'string' && Array.isArray(result.files)) {
      const item = resolveMeritItem({ rubric: result.rubric, subitem: result.subitem })
      if (item) result.itemId = item.id
    }
    if (typeof result.content === 'string' && result.content.startsWith('data:application/pdf;base64,')) {
      try {
        const pdf = atob(result.content.split(',')[1])
        if (pdf.includes('LEGAJOS - DOCUMENTO SIMULADO')) {
          result.content = mockAttachment(String(result.name ?? 'Documento').replace(/\.pdf$/i, ''), Number(result.version) || 1).content
        }
      } catch { /* El validador de almacenamiento se encarga de los datos ilegibles. */ }
    }
    return result
  }
  return visit(value)
}
