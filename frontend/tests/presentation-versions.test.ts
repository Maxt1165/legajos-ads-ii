import test from 'node:test'
import assert from 'node:assert/strict'
import { applyMeritChanges, presentationIssues, presentRecords } from '../src/features/records/model.ts'
import { currentTeacher, isApplicationState, syncWorkspace } from '../src/app/state.ts'
import { createTestState, mockAttachment } from './fixtures/application.ts'
import { getEvidenceVersion, latestValidation } from '../src/features/evaluation/model.ts'

const now = new Date('2026-10-16T12:00:00-05:00')

test('presentar verifica facultad, estado y plazo al guardar y registra una postulación con sus versiones', () => {
  const state = createTestState(), teacher = currentTeacher(state, 'D-004')
  const record = state.records[teacher.id], process = state.administration.processes[0]
  const presented = presentRecords(record, state.administration.processes, process.id, teacher.id, teacher.faculty, now)
  assert.equal(presented.postulation?.teacherId, teacher.id)
  assert.equal(presented.postulation?.processId, process.id)
  assert.ok(presented.postulation?.versionIds.length)
  assert.deepEqual(presented.presentedMerits, record.merits)
  for (const invalid of [[], [{ ...process, faculty: 'Otra facultad' }], [{ ...process, end: '2026-10-15' }], [{ ...process, start: '2026-10-17' }], [{ ...process, status: 'En evaluación' as const }]]) {
    assert.throws(() => presentRecords(record, invalid, process.id, teacher.id, teacher.faculty, now))
  }
  assert.throws(() => presentRecords(presented, [process], process.id, teacher.id, teacher.faculty, now), /ya está registrada/)
  assert.equal(presentationIssues({ ...record, merits: [] }, [process], process.id, teacher.faculty, '2026-10-16').length, 1)
})

test('los límites de presentación se comprueban en fecha de Lima y no bloquean la edición posterior', () => {
  const state = createTestState(), process = { ...state.administration.processes[0], start: '2026-10-15', end: '2026-10-15' }
  const record = state.records['D-004']
  assert.doesNotThrow(() => presentRecords(record, [process], process.id, 'D-004', process.faculty, new Date('2026-10-16T04:59:59Z')))
  assert.throws(() => presentRecords(record, [process], process.id, 'D-004', process.faculty, new Date('2026-10-16T05:00:00Z')), /plazo/)
})

test('Documento y VersionDocumento permanecen separados y las versiones no se sobrescriben', () => {
  let state = createTestState()
  const record = state.records['D-004'], merit = record.merits[0]
  const original = state.workspace.documentStore!.versions.find(file => file.documentId === merit.id)!
  const replacement = mockAttachment('Nueva evidencia')
  state.records['D-004'] = applyMeritChanges(record, record.merits.map(item => item.id === merit.id ? { ...item, files: [replacement] } : item), state.administration.processes, 'Ingeniería Industrial', '2026-10-16')
  state = syncWorkspace(state)
  const stored = state.workspace.documentStore!
  assert.equal(stored.documents.filter(doc => doc.id === merit.id).length, 1)
  assert.deepEqual(stored.versions.find(file => file.id === original.id), original)
  assert.equal(state.records['D-004'].merits[0].files[0].version, 2)
  const tampered = structuredClone(state)
  tampered.records['D-004'].merits[0].files[0].content = mockAttachment('Contenido alterado').content
  assert.throws(() => syncWorkspace(tampered), /no se puede sobrescribir/)
  assert.equal(isApplicationState(JSON.parse(JSON.stringify(state))), true)
})

test('la validación pertenece a la versión y evaluación revisadas; una versión nueva no hereda aprobación', () => {
  let state = createTestState()
  const doc = state.workspace.documents!.find(item => item.teacherId === 'D-001')!
  const validation = latestValidation(state.workspace, doc.id)!
  assert.equal(validation.versionId, doc.file?.id)
  assert.equal(validation.evaluationId, doc.evaluationId)
  const wrong = { ...validation, id: 'VAL-AJENA', verdict: 'rechazado' as const, evaluationId: 'OTRA-EVALUACION' }
  assert.equal(latestValidation({ ...state.workspace, validations: [...state.workspace.validations, wrong] }, doc.id)?.id, validation.id)
  const record = state.records['D-003'], observation = record.observations[0]
  const before = state.workspace.documents!.find(item => item.id === observation.evidenceId)!
  observation.files = [mockAttachment('Corrección', 2)]; observation.correction = 'Corregido'; observation.sent = now.toISOString()
  state = syncWorkspace(state)
  const after = state.workspace.documents!.find(item => item.id === before.id)!
  assert.notEqual(after.file?.id, before.file?.id)
  assert.equal(latestValidation(state.workspace, after.id), undefined)
  assert.equal(getEvidenceVersion(state.workspace, before.id, before.file!.id)?.content, before.content)
  assert.equal(getEvidenceVersion(state.workspace, before.id, doc.file!.id), undefined)
  assert.equal(isApplicationState(JSON.parse(JSON.stringify(state))), true)
})
