import { canAccess } from '../features/admin/model.ts'
import type { Account } from '../features/admin/model.ts'
import { getEvidenceVersion } from '../features/evaluation/model.ts'
import type { Validation } from '../features/evaluation/model.ts'
import { todayInLima } from '../features/records/model.ts'
import { canEvaluate, withAudit } from './state.ts'
import type { ApplicationState } from './state.ts'

export function registerValidation(state: ApplicationState, actor: Account, teacherId: string, validation: Validation): ApplicationState {
  if (!canEvaluate(actor, 'Comisión de Evaluación', teacherId, state) || !canAccess('documentos', 'Comisión de Evaluación', state.administration)) throw new Error('No tienes asignado este expediente para revisión.')
  const record = state.records[teacherId], process = state.administration.processes.find(process => process.id === record.processId)
  const evaluation = state.workspace.evaluations?.[teacherId]
  if (evaluation?.complete || process?.status === 'Cerrada') throw new Error('La evaluación está en modo de consulta.')
  const document = validation.versionId && getEvidenceVersion(state.workspace, validation.evidenceId, validation.versionId)
  if (!document || document.teacherId !== teacherId || document.evaluationId !== evaluation?.id || validation.evaluationId !== evaluation?.id) throw new Error('La versión revisada no corresponde a esta evaluación.')
  if (!validation.justification.trim() || !['aprobado', 'observado', 'rechazado'].includes(validation.verdict)) throw new Error('Indica el veredicto y su justificación.')
  if (validation.verdict === 'observado' && (!validation.deadline || validation.deadline < todayInLima())) throw new Error('Indica un plazo de subsanación vigente.')
  if (state.workspace.validations.some(item => item.id === validation.id)) throw new Error('La validación ya está registrada.')
  return withAudit({ ...state, workspace: { ...state.workspace, validations: [...state.workspace.validations, { ...validation, createdAt: new Date().toISOString(), evidenceVersion: document.version }] } }, actor, 'Registrar validación documental', document.title, { objectId: validation.id, objectType: 'ValidacionDocumento' })
}
