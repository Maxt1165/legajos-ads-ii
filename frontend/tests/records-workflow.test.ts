import test from 'node:test'
import assert from 'node:assert/strict'
import { canPresent, canSendCorrections, initialRecords, isRecords, missingRubrics } from '../src/features/records/model.ts'
import type { Attachment, Observation, Records } from '../src/features/records/model.ts'

const file: Attachment = { id: 'archivo', name: 'titulo.pdf', content: 'data:application/pdf;base64,JVBERg==', version: 1, date: '2026-10-15' }
const records: Records = { ...initialRecords, merits: [{ id: 'merito', rubric: 0, subitem: 'Título profesional', description: 'Título', date: '2020-01-01', institution: 'UNP', quantity: '', files: [file] }] }
const observation: Observation = { id: 'observacion', title: 'Título', detail: 'Adjuntar reverso', rubric: 0, registered: '2026-10-12', deadline: '2026-10-15', correction: 'Reverso adjunto', files: [file] }

test('CU02 bloquea la presentación sin adjuntos, aunque haya méritos, y permite faltantes con documentos', () => {
  assert.equal(canPresent(initialRecords), false)
  assert.equal(canPresent({ ...records, merits: records.merits.map(m => ({ ...m, files: [] })) }), false)
  assert.ok(missingRubrics(records).length > 0)
  assert.equal(canPresent(records), true)
  assert.equal(canPresent({ ...records, presented: '2026-10-15' }), false)
})

test('CU01 mantiene el borrador separado del legajo que puede presentarse', () => {
  const draft = { ...records, draftMerits: records.merits }
  assert.equal(isRecords(draft), true)
  assert.equal(canPresent(draft), false)
  assert.equal(isRecords({ ...records, draftMerits: [{ id: 'incompleto' }] }), false)
  assert.equal(canPresent({ ...draft, draftMerits: undefined }), true)
})

test('CU04 exige correcciones guardadas, archivo y plazo comunicado vigente', () => {
  const corrected = { ...records, observations: [observation] }
  assert.equal(canSendCorrections(corrected, '2026-10-15', false), true)
  assert.equal(canSendCorrections(corrected, '2026-10-15', true), false)
  assert.equal(canSendCorrections(corrected, '2026-10-16', false), false)
  for (const change of [{ deadline: '' }, { correction: ' ' }, { files: [] }, { sent: '2026-10-14' }, { resolved: true }]) {
    assert.equal(canSendCorrections({ ...corrected, observations: [{ ...observation, ...change }] }, '2026-10-15', false), false)
  }
  assert.equal(canSendCorrections({ ...corrected, observations: [observation, { ...observation, id: 'otra', files: [] }] }, '2026-10-15', false), false)
})
