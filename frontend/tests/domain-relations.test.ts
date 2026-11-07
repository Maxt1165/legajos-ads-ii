import test from 'node:test'
import assert from 'node:assert/strict'
import { assignedTeachers, canEvaluate, isApplicationState } from '../src/app/state.ts'
import { createTestState } from './fixtures/application.ts'
import { applyGradeChanges, evaluationDetails } from '../src/app/evaluationRelations.ts'
import { administrationChanges } from '../src/features/admin/relations.ts'
import { canAccess } from '../src/features/admin/model.ts'

test('las asignaciones se resuelven por miembro, comisión y convocatoria, sin depender del nombre', () => {
  const state = createTestState(), actor = state.administration.users.find(user => user.id === 'U-002')!
  assert.equal(canEvaluate({ ...actor, name: 'Nombre actualizado' }, 'Comisión de Evaluación', 'D-003', state), true)
  state.administration.commissions!.forEach(commission => { commission.teacherIds = commission.teacherIds.filter(id => id !== 'D-003') })
  assert.equal(canEvaluate(actor, 'Comisión de Evaluación', 'D-003', state), false)
  assert.equal(assignedTeachers(actor, state).some(teacher => teacher.id === 'D-003'), false)
  state.administration.members!.forEach(member => { member.active = false })
  assert.deepEqual(assignedTeachers(actor, state), [])
})

test('los permisos del catálogo se aplican al acceso y sus referencias se validan', () => {
  const state = createTestState()
  assert.equal(canAccess('documentos', 'Comisión de Evaluación', state.administration), true)
  state.administration.roleDefinitions!.find(role => role.id === 'Comisión de Evaluación')!.permissionIds = []
  assert.equal(canAccess('documentos', 'Comisión de Evaluación', state.administration), false)
  state.administration.roleDefinitions![0].permissionIds.push('permiso-inexistente')
  assert.equal(isApplicationState(state), false)
})

test('la administración protege tablas utilizadas y permite solo cambios de estado en convocatorias existentes', () => {
  const state = createTestState(), original = state.administration
  const changedTable = structuredClone(original); changedTable.tables[0].criteria[0].unit = 14
  assert.throws(() => administrationChanges(original, changedTable, 'U-003', state.teachers), /tabla vigente/)
  const changedProcess = structuredClone(original); changedProcess.processes[0].end = '2026-11-30'
  assert.throws(() => administrationChanges(original, changedProcess, 'U-003', state.teachers), /Solo se puede cambiar el estado/)
  const closed = structuredClone(original); closed.processes[0].status = 'Cerrada'
  assert.equal(administrationChanges(original, closed, 'U-003', state.teachers).processes[0].status, 'Cerrada')
  assert.throws(() => administrationChanges(original, closed, 'U-001', state.teachers), /permiso/)
})

test('la valoración vincula mérito, criterio, ítem, versión y evaluación y rechaza criterios de otro ítem', () => {
  const state = createTestState(), merit = state.records['D-003'].presentedMerits![0]
  const document = state.workspace.documents!.find(doc => doc.id === merit.id)!
  state.workspace.validations.push({ id: 'VAL-CALIFICAR', evidenceId: merit.id, versionId: document.file!.id, evaluationId: document.evaluationId, verdict: 'aprobado', justification: 'Verificado', createdAt: new Date().toISOString() })
  const row = { meritId: merit.id, criterionId: 'maestria', quantity: 1, bonus: false, scope: '', conditionsConfirmed: true }
  const book = { ...state.gradebook, items: { 'D-003': [row] } }
  const next = applyGradeChanges(state, 'D-003', book), grade = next.gradebook.items!['D-003'][0]
  assert.equal(grade.itemId, 'maestria'); assert.equal(grade.tableId, 'T-2016')
  assert.equal(grade.versionId, document.file!.id); assert.equal(grade.evaluationId, document.evaluationId)
  assert.equal(grade.calculatedPoints, 20)
  assert.equal(next.gradebook.rubricScores!['D-003'][0].calculated, 20)
  assert.throws(() => applyGradeChanges(state, 'D-003', { ...book, items: { 'D-003': [{ ...row, criterionId: 'doctor' }] } }), /no corresponde/)
  assert.throws(() => applyGradeChanges(state, 'D-003', { ...book, items: { 'D-003': [{ ...row, conditionsConfirmed: false }] } }), /confirma/)
  const detail = evaluationDetails(next, 'D-003', 0)
  assert.equal(detail.valuations[0].merit.id, merit.id)
  assert.ok(detail.documents.every(doc => doc.teacherId === 'D-003'))
  assert.equal(isApplicationState(next), true)
})
