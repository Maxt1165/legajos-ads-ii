import type { Administration } from '../features/admin/model'
import { administrationChanges } from '../features/admin/relations'
import type { Workspace } from '../features/evaluation/model'
import { saveCorrectionDrafts, submitCorrections } from '../features/records/corrections'
import type { Gradebook } from '../features/records/gradingModel'
import { applyMeritChanges, presentRecords } from '../features/records/model'
import { applyGradeChanges } from './evaluationRelations'
import type { RouteId } from './navigation'
import type { ApplicationState } from './state'
import { canEvaluate, closureIssues, withAudit } from './state'
import type { ApplicationStore } from './store'
import { registerValidation } from './validationActivity'

import type { Account, Role } from '../features/admin/model'
import type { Teacher } from '../features/evaluation/model'

type ActionContext = ApplicationStore & {
  actor: Account; role: Role; view: RouteId | null; title?: string; permitted: boolean;
  teacher: Teacher | null; ownTeacher: Teacher | null; processClosed: boolean; ownProcessClosed: boolean;
}
export function workspaceActions({ state, update, actor, role, view, title, permitted, teacher, ownTeacher, processClosed, ownProcessClosed }: ActionContext) {
  function commit(change: (current: Workspace) => Workspace) {
    if (!teacher || processClosed || !permitted || !canEvaluate(actor, role, teacher.id, state)) return
    update(current => {
      const workspace = change(current.workspace)
      const validations = workspace.validations.filter(validation => !current.workspace.validations.some(old => old.id === validation.id))
      if (validations.length) return validations.reduce((state, validation) => registerValidation(state, actor, teacher.id, validation), current)
      return withAudit({ ...current, workspace }, actor, 'Actualizar evaluación', `${title} · ${teacher.name}`)
    })
  }
  function saveAdministration(next: Administration) {
    if (role !== 'Administrador' || !actor.active) return
    update(current => ({ ...current, administration: administrationChanges(current.administration, next, actor.id, current.teachers) }))
  }
  function saveRecord(next: ApplicationState['records'][string]) {
    if (!ownTeacher || role !== 'Docente' || !permitted) return
    if (view === 'registro') {
      update(current => withAudit({
        ...current,
        records: { ...current.records, [ownTeacher.id]: applyMeritChanges(current.records[ownTeacher.id], next.merits, current.administration.processes, ownTeacher.faculty) },
      }, actor, 'Actualizar méritos del legajo', ownTeacher.name))
      return
    }
    if (view === 'presentacion') {
      update(current => withAudit({ ...current, records: { ...current.records,
        [ownTeacher.id]: presentRecords(current.records[ownTeacher.id], current.administration.processes, next.processId ?? '', ownTeacher.id, ownTeacher.faculty),
      } }, actor, 'Presentar legajo', ownTeacher.name))
      return
    }
    if (view === 'subsanacion') {
      update(current => {
        const record = current.records[ownTeacher.id]
        if (current.administration.processes.find(process => process.id === record.processId)?.status === 'Cerrada') throw new Error('La convocatoria está cerrada y no admite subsanaciones.')
        const updated = next.correctionSent !== record.correctionSent ? submitCorrections(record) : saveCorrectionDrafts(record, next.observations)
        return withAudit({ ...current, records: { ...current.records, [ownTeacher.id]: updated } }, actor, next.correctionSent !== record.correctionSent ? 'Enviar subsanación' : 'Guardar respuesta documental', ownTeacher.name)
      })
      return
    }
    if (ownProcessClosed && state.records[ownTeacher.id].presented) return
    update(current => withAudit(
      { ...current, records: { ...current.records, [ownTeacher.id]: next } },
      actor, 'Actualizar legajo', title ?? 'Mi legajo',
    ))
  }
  function saveGrades(next: Gradebook) {
    if (!teacher || teacher.complete || processClosed || !canEvaluate(actor, role, teacher.id, state)) return
    update(current => withAudit(applyGradeChanges(current, teacher.id, next), actor, 'Registrar calificación', teacher.name))
  }
  function closeEvaluation(acta: string) {
    if (!teacher || processClosed || !acta.trim() || !canEvaluate(actor, role, teacher.id, state)) return
    update(current => closureIssues(current, teacher.id).length ? current : withAudit({
      ...current,
      workspace: {
        ...current.workspace,
        evaluations: {
          ...current.workspace.evaluations,
          [teacher.id]: { complete: true, evaluatedAt: new Date().toISOString(), acta },
        },
      },
    }, actor, 'Concluir evaluación', teacher.name))
  }

  return { commit, saveAdministration, saveRecord, saveGrades, closeEvaluation }
}
