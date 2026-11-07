import test from 'node:test'
import assert from 'node:assert/strict'
import { allEvidence, canReviewEvidence, evaluationIssues, latestValidation } from '../src/features/evaluation/model.ts'
import { createEmptyWorkspace } from '../src/features/evaluation/model.ts'
const initialWorkspace = createEmptyWorkspace()
import { teachers } from './fixtures/evaluation.ts'
import type { Validation } from '../src/features/evaluation/model.ts'
import { observationsForRecords, publishDocuments } from '../src/features/records/documentWorkflow.ts'
import type { Attachment, Records } from '../src/features/records/model.ts'

const file: Attachment = { id: 'archivo-1', name: 'titulo.pdf', content: 'data:application/pdf;base64,JVBERg==', version: 1, date: '2026-10-15T10:00:00-05:00' }
const records: Records = { merits: [{ id: 'merito-1', rubric: 0, subitem: 'Título profesional', description: 'Título de ingeniería', date: '2020-01-01', institution: 'UNP', quantity: '', files: [file] }], observations: [] }

test('el archivo solo llega a revisión al presentar; mantiene identidad y no se duplica', () => {
  assert.deepEqual(publishDocuments(initialWorkspace, records, 'D-001'), initialWorkspace)
  const submitted = { ...records, presented: '2026-10-15T11:00:00-05:00' }
  const workspace = publishDocuments(initialWorkspace, submitted, 'D-001')
  const document = workspace.documents![0]
  assert.equal(document.teacherId, 'D-001')
  assert.equal(document.file?.content, file.content)
  assert.equal(latestValidation(workspace, document.id), undefined)
  assert.equal(canReviewEvidence(teachers[0], document), true)
  assert.equal(canReviewEvidence(teachers[0]), false)
  assert.equal(publishDocuments(workspace, submitted, 'D-001').documents?.length, 1)
  assert.equal(allEvidence(workspace).filter(item => item.teacherId === 'D-002').some(item => item.id === document.id), false)
  assert.ok(evaluationIssues(teachers[0], workspace).length)
})

test('presentar, observar, corregir, reenviar y aprobar conserva las versiones y decisiones mock', () => {
  const submitted = { ...records, presented: '2026-10-15T11:00:00-05:00' }
  let workspace = publishDocuments(initialWorkspace, submitted, 'D-001')
  const document = workspace.documents![0]
  const observed: Validation = { id: 'VAL-OBS', evidenceId: document.id, versionId: file.id, verdict: 'observado', justification: 'Falta reverso', deadline: '2026-10-20', createdAt: '2026-10-15T12:00:00-05:00' }
  workspace = { ...workspace, validations: [...workspace.validations, observed] }
  const visible = observationsForRecords(submitted, workspace, 'D-001')
  assert.equal(visible.observations[0].detail, 'Falta reverso')
  assert.equal(visible.observations[0].deadline, '2026-10-20')
  assert.equal(visible.observations[0].evidenceId, document.id)
  const corrected: Records = { ...visible, observations: visible.observations.map(o => ({ ...o, correction: 'Reverso incorporado', files: [{ ...file, id: 'archivo-2', name: 'titulo-completo.pdf', version: 2 }] })) }
  assert.equal(publishDocuments(workspace, corrected, 'D-001').documents![0].file?.id, file.id)
  const sent = { ...corrected, observations: corrected.observations.map(o => ({ ...o, sent: '2026-10-16T09:00:00-05:00' })) }
  workspace = publishDocuments(workspace, sent, 'D-001')
  assert.equal(workspace.documents![0].file?.id, 'archivo-2')
  assert.equal(workspace.documents![0].file?.version, 2)
  assert.equal(workspace.documents![0].previousFiles![0].content, file.content)
  assert.equal(latestValidation(workspace, document.id), undefined)
  assert.equal(observationsForRecords(sent, workspace, 'D-001').observations[0].resolved, false)
  workspace = { ...workspace, validations: [...workspace.validations, { ...observed, id: 'VAL-OK', versionId: 'archivo-2', verdict: 'aprobado', justification: 'Documento completo', createdAt: '2026-10-16T10:00:00-05:00' }] }
  assert.equal(observationsForRecords(sent, workspace, 'D-001').observations[0].resolved, true)
  assert.equal(latestValidation(workspace, document.id)?.id, 'VAL-OK')
  assert.equal(publishDocuments(workspace, sent, 'D-001').documents![0].previousFiles?.length, 1)
  assert.ok(workspace.validations.some(v => v.id === 'VAL-OBS'))
})

test('serializar conserva archivos, versiones y validaciones sin datos implícitos', () => {
  const workspace = publishDocuments(initialWorkspace, { ...records, presented: '2026-10-15' }, 'D-001')
  const document = workspace.documents![0]
  workspace.validations = [...workspace.validations, { id: 'VAL-NUEVA', evidenceId: document.id, versionId: file.id, verdict: 'aprobado', justification: 'Revisado', createdAt: '2026-10-15T12:00:00-05:00' }]
  const loaded = JSON.parse(JSON.stringify(workspace))
  assert.deepEqual(loaded.documents, workspace.documents)
  assert.equal(latestValidation(loaded, document.id)?.id, 'VAL-NUEVA')
})
