import { criterionItem } from '../features/admin/relations.ts'
import { getEvidence, latestValidation, totalScore } from '../features/evaluation/model.ts'
import { resolveMeritItem } from '../features/records/items.ts'
import { calculateMerits } from '../features/records/scoring.ts'
import { isGradebook } from '../features/records/gradingModel.ts'
import type { Gradebook } from '../features/records/gradingModel.ts'
import type { ApplicationState } from './state.ts'

export function applyGradeChanges(state: ApplicationState, teacherId: string, next: Gradebook): ApplicationState {
  if (!isGradebook(next)) throw new Error('Revisa los puntajes, las fechas y las valoraciones.')
  const record = state.records[teacherId], evaluation = state.workspace.evaluations?.[teacherId]
  const process = state.administration.processes.find(process => process.id === record.processId)
  const table = state.administration.tables.find(table => table.id === process?.tableId)
  if (!evaluation?.id || evaluation.complete || !table || process?.status === 'Cerrada') throw new Error('La evaluación no está disponible para calificar.')
  const merits = record.presentedMerits ?? record.merits
  const grades = (next.items?.[teacherId] ?? []).map(grade => {
    const merit = merits.find(merit => merit.id === grade.meritId), criterion = table.criteria.find(criterion => criterion.id === grade.criterionId)
    const item = merit && resolveMeritItem(merit), validation = latestValidation(state.workspace, grade.meritId)
    if (!merit || !criterion || !item || criterionItem(criterion)?.id !== item.id || criterion.rubric !== merit.rubric) throw new Error('El criterio no corresponde al ítem del mérito y a la tabla de la convocatoria.')
    if (grade.tableId && grade.tableId !== table.id || grade.evaluationId && grade.evaluationId !== evaluation.id) throw new Error('La valoración pertenece a otra tabla o evaluación.')
    if (validation?.verdict !== 'aprobado' || !grade.conditionsConfirmed || grade.versionId && grade.versionId !== validation.versionId) throw new Error('Revisa la versión aprobada y confirma las condiciones antes de valorar.')
    const calculatedPoints = calculateMerits(table, [grade])[merit.rubric]
    return { ...grade, id: grade.id ?? `VALORACION-${evaluation.id}-${merit.id}`, tableId: table.id, evaluationId: evaluation.id, itemId: item.id, versionId: validation.versionId, calculatedPoints }
  })
  const calculated = calculateMerits(table, grades), assigned = next.scores[teacherId] ?? state.gradebook.scores[teacherId] ?? state.teachers.find(teacher => teacher.id === teacherId)?.scores
  const changes = next.history.filter(row => row.teacherId === teacherId && !state.gradebook.history.some(old => old.id === row.id)).map(row => {
    if (!row.reason.trim() || row.after < 0 || row.after > table.maxima[row.rubric]) throw new Error('El ajuste requiere justificación y debe respetar el máximo del rubro.')
    return { ...row, evaluationId: evaluation.id, rubricId: `RUBRO-${table.id}-${row.rubric + 1}`, tableId: table.id }
  })
  const gradebook: Gradebook = { ...state.gradebook,
    items: { ...state.gradebook.items, [teacherId]: grades }, scores: { ...state.gradebook.scores, ...(assigned ? { [teacherId]: assigned } : {}) },
    history: [...state.gradebook.history, ...changes],
    exams: { ...state.gradebook.exams, ...Object.fromEntries(Object.entries(next.exams).filter(([key]) => key === `${teacherId}-clase` || key === `${teacherId}-entrevista`)) },
    rubricScores: { ...state.gradebook.rubricScores, [teacherId]: table.maxima.map((_, index) => ({ id: `PUNTAJE-${evaluation.id}-${index + 1}`, evaluationId: evaluation.id!, rubricId: `RUBRO-${table.id}-${index + 1}`, calculated: calculated[index], assigned: assigned?.[index] ?? 0 })) },
  }
  return { ...state, gradebook, workspace: { ...state.workspace, evaluations: { ...state.workspace.evaluations, [teacherId]: { ...evaluation, totalScore: totalScore(assigned ?? []) } } } }
}

export function evaluationDetails(state: ApplicationState, teacherId: string, rubric: number) {
  const record = state.records[teacherId], evaluationId = state.workspace.evaluations?.[teacherId]?.id
  const tableId = state.administration.processes.find(process => process.id === record?.processId)?.tableId
  const table = state.administration.tables.find(table => table.id === tableId), merits = record?.presentedMerits ?? record?.merits ?? []
  const valuations = (state.gradebook.items?.[teacherId] ?? []).filter(grade => !grade.evaluationId || grade.evaluationId === evaluationId)
    .flatMap(grade => { const merit = merits.find(merit => merit.id === grade.meritId), criterion = table?.criteria.find(criterion => criterion.id === grade.criterionId)
      return merit?.rubric === rubric && criterion ? [{ ...grade, merit, criterion }] : [] })
  return { evaluationId, valuations,
    adjustments: state.gradebook.history.filter(row => row.teacherId === teacherId && row.rubric === rubric && (!row.evaluationId || row.evaluationId === evaluationId)),
    documents: getEvidence(state.workspace).filter(doc => doc.teacherId === teacherId && doc.rubricIndex === rubric && (!doc.evaluationId || doc.evaluationId === evaluationId)),
  }
}
