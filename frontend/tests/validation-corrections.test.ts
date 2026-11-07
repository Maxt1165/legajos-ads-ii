import test from 'node:test'
import assert from 'node:assert/strict'
import { isApplicationState, syncWorkspace } from '../src/app/state.ts'
import { createTestState, mockAttachment } from './fixtures/application.ts'
import { registerValidation } from '../src/app/validationActivity.ts'
import { saveCorrectionDrafts, submitCorrections } from '../src/features/records/corrections.ts'
import { latestValidation } from '../src/features/evaluation/model.ts'

const now = new Date('2026-10-16T12:00:00-05:00')
function fixture() {
  const state = createTestState(), actor = state.administration.users.find(user => user.id === 'U-002')!
  const document = state.workspace.documents!.find(doc => doc.teacherId === 'D-003')!
  const validation = { id: 'VAL-PRUEBA', evidenceId: document.id, versionId: document.file!.id, evaluationId: document.evaluationId, verdict: 'aprobado' as const, justification: 'Documento verificado', createdAt: now.toISOString() }
  return { state, actor, document, validation }
}
function correctionRecord() {
  const { state } = fixture(), record = structuredClone(state.records['D-003'])
  record.observations = record.observations.slice(0, 1).map(detail => ({ ...detail, deadline: '2026-10-17', correction: '', files: [], sent: undefined, resolved: false, superseded: false }))
  record.correctionSent = undefined; record.correctionDetails = []; record.correctionSubmissions = []
  return { state, record }
}

test('validación registra autor por ID y objeto sin depender del nombre; persiste al recargar', () => {
  const { state, actor, validation } = fixture()
  const next = registerValidation(state, { ...actor, name: 'Nombre actualizado' }, 'D-003', validation)
  const entry = next.administration.activity.find(entry => entry.objectId === validation.id)!
  assert.equal(entry.actorId, actor.id); assert.equal(entry.objectType, 'ValidacionDocumento')
  assert.equal(entry.actor, 'Nombre actualizado')
  assert.equal(next.workspace.validations.at(-1)?.versionId, validation.versionId)
  assert.equal(isApplicationState(JSON.parse(JSON.stringify(next))), true)
  assert.throws(() => registerValidation(next, actor, 'D-003', validation), /ya está registrada/)
})

test('validación rechaza falta de asignación, versión o evaluación ajenas y cierre', () => {
  const { state, actor, validation } = fixture()
  assert.throws(() => registerValidation(state, state.administration.users[0], 'D-003', validation), /asignado/)
  for (const changed of [{ ...validation, versionId: 'VERSION-AJENA' }, { ...validation, evaluationId: 'EVAL-AJENA' }]) {
    assert.throws(() => registerValidation(state, actor, 'D-003', changed), /no corresponde/)
  }
  state.workspace.evaluations!['D-003'].complete = true
  assert.throws(() => registerValidation(state, actor, 'D-003', validation), /consulta/)
})

test('subsanación solo textual conserva versión, agrupa respuesta y no resuelve antes de revisión', () => {
  const { state, record } = correctionRecord(), before = state.workspace.documentStore!.versions.length
  const draft = saveCorrectionDrafts(record, record.observations.map(detail => ({ ...detail, correction: 'Se aclara el alcance del certificado.' })), '2026-10-16')
  const sent = submitCorrections(draft, now)
  assert.equal(record.observations[0].correction, '')
  assert.equal(sent.correctionSubmissions!.length, 1)
  const response = sent.correctionDetails![0]
  assert.equal(response.observationDetailId, record.observations[0].id)
  assert.equal(response.versionId, undefined)
  assert.equal(sent.documentObservations![0].detailIds.includes(response.observationDetailId), true)
  assert.equal(sent.observations[0].resolved, false)
  const next = syncWorkspace({ ...state, records: { ...state.records, 'D-003': sent } })
  assert.equal(next.workspace.documentStore!.versions.length, before)
  assert.equal(isApplicationState(JSON.parse(JSON.stringify(next))), true)
  assert.throws(() => submitCorrections(sent, now), /Guarda una respuesta/)
})

test('subsanación con archivo crea versión vinculada sin heredar aprobación ni borrar historial', () => {
  const { state, record } = correctionRecord(), observation = record.observations[0]
  const old = state.workspace.documents!.find(doc => doc.id === observation.evidenceId)!
  const draft = saveCorrectionDrafts(record, [{ ...observation, correction: 'Certificado corregido', files: [mockAttachment('Corrección', 2)] }], '2026-10-16')
  const sent = submitCorrections(draft, now)
  const next = syncWorkspace({ ...state, records: { ...state.records, 'D-003': sent } })
  const current = next.workspace.documents!.find(doc => doc.id === old.id)!
  assert.notEqual(current.file!.id, old.file!.id)
  assert.equal(sent.correctionDetails![0].versionId, current.file!.id)
  assert.ok(next.workspace.documentStore!.versions.some(version => version.id === old.file!.id))
  assert.equal(latestValidation(next.workspace, old.id), undefined)
})

test('subsanación exige respuesta, plazo vigente al guardar y al enviar y protege envíos anteriores', () => {
  const { record } = correctionRecord(), observation = record.observations[0]
  assert.throws(() => submitCorrections(record, now), /Guarda una respuesta/)
  assert.throws(() => saveCorrectionDrafts(record, [{ ...observation, correction: 'Fuera de plazo' }], '2026-10-18'), /plazo/)
  const draft = saveCorrectionDrafts(record, [{ ...observation, correction: 'Aclaración' }], '2026-10-16')
  assert.throws(() => submitCorrections(draft, new Date('2026-10-18T12:00:00-05:00')), /plazo/)
  const sent = submitCorrections(draft, now)
  assert.throws(() => saveCorrectionDrafts(sent, [{ ...sent.observations[0], correction: 'Alteración posterior' }], '2026-10-16'), /no admite/)
})
