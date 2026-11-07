import test from 'node:test'
import assert from 'node:assert/strict'
import { createEmptyState, isApplicationState, currentTeacher, assignedTeachers, syncWorkspace } from '../src/app/state.ts'
import { createEmptyWorkspace, getEvidence } from '../src/features/evaluation/model.ts'
import { normalizeAdministration } from '../src/features/admin/relations.ts'
import { createEmptyAdministration } from '../src/features/admin/model.ts'
import { initialAdministration } from './fixtures/administration.ts'

test('inicia sin cuentas, expedientes, evidencias ni resultados y acepta estado vacío', () => {
  const state = createEmptyState()
  assert.equal(isApplicationState(state), true)
  assert.deepEqual(state.teachers, [])
  assert.deepEqual(state.records, {})
  assert.deepEqual(state.administration.users, [])
  assert.deepEqual(state.administration.tables, [])
  assert.deepEqual(state.administration.processes, [])
  assert.deepEqual(getEvidence(state.workspace), [])
  assert.deepEqual(state.workspace.reports, [])
  assert.deepEqual(state.gradebook.scores, {})
  assert.equal(isApplicationState(syncWorkspace(state)), true)
  assert.equal(currentTeacher(state, 'desconocido'), null)
})
test('normalizar no fabrica comisiones ni asignaciones de cuentas', () => {
  const state = createEmptyState()
  state.administration = structuredClone(initialAdministration)
  const normalized = normalizeAdministration(state.administration)
  assert.deepEqual(normalized.commissions, [])
  assert.deepEqual(normalized.members, [])
  assert.deepEqual(assignedTeachers(state.administration.users[1], state), [])
})
test('los estados vacíos no comparten arreglos mutables ni agregan evidencias por defecto', () => {
  const first = createEmptyState(), second = createEmptyState()
  first.administration.users.push(initialAdministration.users[0])
  assert.deepEqual(second.administration, createEmptyAdministration())
  assert.deepEqual(getEvidence({ ...createEmptyWorkspace(), documents: undefined }), [])
})
