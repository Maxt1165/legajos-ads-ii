import test from 'node:test'
import assert from 'node:assert/strict'
import { assignedTeachers, canEvaluate, closureIssues, currentTeacher, isApplicationState, syncWorkspace, withAudit } from '../src/app/state.ts'
import { createTestState, demoDeadline, mockAttachment } from './fixtures/application.ts'
import { href, menuFor, readRoute } from '../src/app/navigation.ts'
import { evaluationIssues, finalReportIssues, getEvidence, latestValidation, reportHtml, totalScore } from '../src/features/evaluation/model.ts'
import { calculateMerits } from '../src/features/records/scoring.ts'
import type { MeritGrade } from '../src/features/records/scoring.ts'

const item = (meritId: string, criterionId: string, quantity = 1, scope = '', bonus = false): MeritGrade => ({ meritId, criterionId, quantity, scope, bonus })

test('el estado conserva expedientes independientes y relaciones válidas', () => {
  const state = createTestState()
  assert.equal(isApplicationState(JSON.parse(JSON.stringify(state))), true)
  assert.equal(state.records['D-004'].presented, undefined)
  assert.ok(state.records['D-003'].observations.length)
  assert.equal(currentTeacher(state, 'D-001').complete, true)
  assert.equal(currentTeacher(state, 'D-003').complete, false)
  assert.equal(getEvidence(state.workspace).filter(d => d.teacherId === 'D-004').length, 0)
  assert.deepEqual(finalReportIssues(currentTeacher(state, 'D-001'), state.workspace), [])
  assert.match(reportHtml(state.workspace.reports[0]), /77[.,]1/)
})

test('presentar un legajo incorpora exactamente sus evidencias al repositorio de revisión', () => {
  const state = createTestState()
  state.records['D-004'].presented = new Date().toISOString()
  const next = syncWorkspace(state)
  const documents = getEvidence(next.workspace).filter(d => d.teacherId === 'D-004')
  assert.equal(documents.length, state.records['D-004'].merits.length)
  assert.ok(documents.every(d => d.content?.startsWith('data:application/pdf;base64,')))
  assert.equal(next.records['D-001'].merits.length, 10)
})

test('guardar y enviar una subsanación conserva el original y exige revisar la nueva versión', () => {
  const state = createTestState()
  const record = state.records['D-003']
  const observation = record.observations[0]
  const oldDoc = getEvidence(state.workspace).find(d => d.id === observation.evidenceId)!
  observation.correction = 'Se adjunta constancia corregida.'
  observation.files = [mockAttachment('Corrección de investigación', 2)]
  // Un borrador no cambia aún la evidencia evaluable.
  assert.equal(getEvidence(syncWorkspace(state).workspace).find(d => d.id === oldDoc.id)?.version, 1)
  observation.sent = new Date().toISOString()
  const sent = syncWorkspace(state)
  const newDoc = getEvidence(sent.workspace).find(d => d.id === oldDoc.id)!
  assert.equal(newDoc.version, 2)
  assert.notEqual(newDoc.content, oldDoc.content)
  assert.equal(latestValidation(sent.workspace, oldDoc.id), undefined)
  assert.ok(sent.workspace.validations.some(v => v.evidenceId === oldDoc.id))
  sent.workspace.validations.push({ id: 'VAL-CORREGIDA', evidenceId: oldDoc.id, evidenceVersion: 2, verdict: 'aprobado', justification: 'Constancia verificada.', createdAt: new Date().toISOString() })
  const reviewed = syncWorkspace(sent)
  assert.equal(reviewed.records['D-003'].observations[0].resolved, true)
  assert.equal(reviewed.records['D-003'].merits.find(m => m.id === oldDoc.id)?.files[0].version, 1)
  reviewed.workspace.validations.push({ id: 'VAL-OBS-V2', evidenceId: oldDoc.id, evidenceVersion: 2, verdict: 'observado', justification: 'Completar una precisión.', createdAt: new Date().toISOString(), deadline: demoDeadline() })
  const secondRound = syncWorkspace(reviewed)
  const nextObservation = secondRound.records['D-003'].observations.at(-1)!
  assert.equal(nextObservation.evidenceVersion, 2)
  nextObservation.files = [mockAttachment('Segunda corrección', (nextObservation.evidenceVersion ?? 1) + 1)]
  nextObservation.correction = 'Precisión atendida.'
  nextObservation.sent = new Date().toISOString()
  const resent = syncWorkspace(secondRound)
  assert.equal(getEvidence(resent.workspace).find(d => d.id === oldDoc.id)?.version, 3)
  assert.equal(latestValidation(resent.workspace, oldDoc.id), undefined)
})

test('reiterar una observación mantiene una sola respuesta pendiente y todo el historial', () => {
  const state = createTestState()
  const observation = state.records['D-003'].observations[0]
  state.workspace.validations.push({ id: 'VAL-NUEVA', evidenceId: observation.evidenceId!, evidenceVersion: 1, verdict: 'observado', justification: 'Precisar la constancia.', createdAt: new Date().toISOString(), deadline: demoDeadline() })
  const next = syncWorkspace(state)
  assert.equal(next.records['D-003'].observations.filter(o => !o.resolved).length, 1)
  assert.equal(next.records['D-003'].observations.length, 2)
})

test('revisión, cierre y recomendación forman un flujo continuo', () => {
  let state = createTestState()
  assert.ok(closureIssues(state, 'D-003').length)
  const docs = getEvidence(state.workspace).filter(d => d.teacherId === 'D-003')
  for (const doc of docs) state.workspace.validations.push({ id: `VAL-${doc.id}`, evidenceId: doc.id, evidenceVersion: 1, verdict: 'aprobado', justification: 'Evidencia verificada.', createdAt: new Date().toISOString() })
  state = syncWorkspace(state)
  assert.deepEqual(closureIssues(state, 'D-003'), [])
  state.workspace.evaluations!['D-003'] = { complete: true, evaluatedAt: new Date().toISOString(), acta: 'ACTA-DEMO-003' }
  const teacher = currentTeacher(state, 'D-003')
  assert.deepEqual(evaluationIssues(teacher, state.workspace), [])
  assert.ok(finalReportIssues(teacher, state.workspace).length)
  state.workspace.recommendations.push({ id: 'REC-003', teacherId: teacher.id, kind: 'ratificar', reason: 'Se revisó el expediente y el mínimo.', createdAt: new Date().toISOString() })
  assert.deepEqual(finalReportIssues(teacher, state.workspace), [])
})

test('las rutas son tareas, conservan expediente y aceptan enlaces anteriores', () => {
  assert.deepEqual(readRoute(href('calificacion', 'D-003')), { id: 'calificacion', teacherId: 'D-003' })
  assert.equal(readRoute('#/validar-documentacion').id, 'documentos')
  assert.equal(readRoute('#/consultar-resultados').id, 'resultados')
  assert.equal(readRoute('').id, 'inicio')
  assert.equal(readRoute('#/no-existe').id, null)
  assert.deepEqual(menuFor('Docente'), ['inicio', 'registro', 'presentacion', 'resultados'])
})

test('los permisos consideran rol, actividad y departamento', () => {
  const state = createTestState()
  const commission = state.administration.users.find(u => u.id === 'U-002')!
  assert.deepEqual(assignedTeachers(commission, state).map(t => t.id), ['D-001', 'D-003', 'D-004'])
  assert.equal(canEvaluate(commission, 'Comisión de Evaluación', 'D-003', state), true)
  assert.equal(canEvaluate(commission, 'Comisión de Evaluación', 'D-002', state), false)
  assert.equal(canEvaluate({ ...commission, active: false }, 'Comisión de Evaluación', 'D-003', state), false)
  assert.equal(canEvaluate(commission, 'Administrador', 'D-003', state), false)
})

test('el cálculo aplica exclusión de grados, bonificaciones y topes compartidos', () => {
  const table = createTestState().administration.tables[0]
  const scores = calculateMerits(table, [item('a', 'titulo'), item('b', 'doctor'), item('c', 'ponente', 10, '', true), item('d', 'cap-3', 10)])
  assert.equal(scores[0], 25)
  assert.equal(scores[1], 10)
  assert.equal(totalScore(scores), 35)
  assert.equal(calculateMerits(table, [item('a', 'panel', 3)])[1], 2.1)
  assert.throws(() => calculateMerits(table, [item('a', 'titulo', 2)]), /cantidad debe ser 1/)
})

test('los idiomas comparten tope por idioma y un máximo de seis en total', () => {
  const table = createTestState().administration.tables[0]
  const scores = calculateMerits(table, [item('a', 'idioma-2', 1, 'Inglés'), item('b', 'idioma-1', 1, 'ingles'), item('c', 'idioma-2', 1, 'Francés'), item('d', 'idioma-2', 1, 'Alemán')])
  assert.equal(scores[7], 6)
  assert.throws(() => calculateMerits(table, [item('a', 'idioma-2')]), /idioma/)
})

test('el motor consume la versión elegida y rechaza entradas inválidas', () => {
  const table = createTestState().administration.tables[0]
  const updated = { ...table, criteria: table.criteria.map(c => c.id === 'ponente' ? { ...c, unit: 1.2 } : c) }
  assert.equal(calculateMerits(updated, [item('a', 'ponente', 2)])[1], 2.4)
  assert.throws(() => calculateMerits(table, [item('a', 'ponente', -1)]))
  assert.throws(() => calculateMerits(table, [item('a', 'ponente'), item('a', 'ponente')]))
  assert.throws(() => calculateMerits(table, [item('a', 'no-existe')]))
})

test('la recuperación rechaza registros dañados y la auditoría conserva su responsable', () => {
  const state = createTestState()
  const broken = structuredClone(state)
  broken.records['D-001'].merits[0].files[0].content = 'javascript:alert(1)'
  assert.equal(isApplicationState(broken), false)
  assert.equal(isApplicationState({ ...state, gradebook: null }), false)
  const invalidAccount = structuredClone(state)
  invalidAccount.administration.users[0].teacherId = 'DOCENTE-INEXISTENTE'
  assert.equal(isApplicationState(invalidAccount), false)
  const actor = state.administration.users[0]
  const next = withAudit(state, actor, 'Actualizar mérito', 'Evidencia de muestra')
  assert.equal(next.administration.activity.at(-1)?.actor, actor.name)
  assert.equal(state.administration.activity.length, 1)
})

