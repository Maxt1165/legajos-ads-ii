import { initialAdministration } from './administration.ts'
import { teachers, evidence } from './evaluation.ts'
import { initialWorkspace } from './workspace.ts'
import { rubric } from '../../src/features/evaluation/model.ts'
import type { Workspace } from '../../src/features/evaluation/model.ts'
import type { Attachment } from '../../src/features/records/model.ts'
import { migrateMeritItem, subitems } from '../../src/features/records/model.ts'
import type { Gradebook } from '../../src/features/records/gradingModel.ts'
import { documentsFromRecords, syncWorkspace } from '../../src/app/state.ts'
import type { ApplicationState } from '../../src/app/state.ts'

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

export function createTestState(): ApplicationState {
  const administration = structuredClone(initialAdministration)
  administration.processes.push({ ...administration.processes[0], id: 'P-CIENCIAS', code: '2026-II-C', faculty: 'Ciencias' })
  administration.commissions = administration.processes.flatMap(process =>
    [...new Set(teachers.filter(t => t.faculty === process.faculty).map(t => t.department))].map(department => ({
      id: `COM-${process.id}-${department}`, processId: process.id, department,
      teacherIds: teachers.filter(t => t.faculty === process.faculty && t.department === department).map(t => t.id),
    })))
  administration.members = administration.users.flatMap(user => administration.commissions!.filter(c => user.roles.includes('Comisión de Evaluación') && c.department === user.department).map(c => ({
    id: `MIEMBRO-${user.id}-${c.id}`, userId: user.id, commissionId: c.id, active: true,
  })))
  const records: ApplicationState['records'] = {}
  for (const teacher of teachers) {
    const original = evidence.filter(e => e.teacherId === teacher.id)
    const merits = rubric.flatMap(([name], index) => {
      if (index === 4 || (teacher.id === 'D-004' && index > 2)) return []
      const item = original.find(e => e.rubricIndex === index)
      return [{ id: item?.id ?? `${teacher.id}-${index + 1}`, rubric: index, subitem: index === 0 ? (teacher.id === 'D-001' ? 'Doctorado' : 'Maestría') : subitems[index][0], description: item?.title ?? name, date: item?.issued ?? '2026-08-20', institution: item?.issuer ?? 'Universidad Nacional de Piura', quantity: 'Mérito acreditado', files: [mockAttachment(`${teacher.name} - ${item?.title ?? name}`)] }]
    })
    records[teacher.id] = { merits: merits.map(migrateMeritItem), observations: [], processId: teacher.faculty === 'Ciencias' ? 'P-CIENCIAS' : 'P-2026', ...(teacher.id !== 'D-004' ? { presented: '2026-10-01T09:00:00-05:00' } : {}) }
  }
  const documents = documentsFromRecords(records, teachers)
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
  return syncWorkspace({ version: 2, teachers: structuredClone(teachers), records, workspace, gradebook, administration })
}

