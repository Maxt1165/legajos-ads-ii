import test from 'node:test'
import assert from 'node:assert/strict'
import { applyMeritChanges, isRecords, recordEditingAccess } from '../src/features/records/model.ts'
import type { Merit, Records } from '../src/features/records/model.ts'
import { childItems, getRecordItem, recordItems, resolveMeritItem } from '../src/features/records/items.ts'
import { initialAdministration } from './fixtures/administration.ts'
import type { Process } from '../src/features/admin/model.ts'
import { documentsFromRecords, isApplicationState, syncWorkspace } from '../src/app/state.ts'
import { createTestState } from './fixtures/application.ts'

const process: Process = { ...initialAdministration.processes[0], start: '2026-10-01', end: '2026-10-30' }
const faculty = process.faculty
const merit: Merit = { id: 'MER-1', itemId: 'titulo-profesional', rubric: 0, subitem: 'Título profesional', description: 'Título', date: '2020-01-01', institution: 'UNP', quantity: '', files: [] }
const records: Records = { merits: [merit], observations: [] }

test('el catálogo conserva identificadores únicos, parentesco y rubro de cada subítem', () => {
  assert.equal(new Set(recordItems.map(item => item.id)).size, recordItems.length)
  const child = getRecordItem('jurado-tesis')!
  assert.equal(child.parentId, 'asesoria-tesis')
  assert.equal(child.rubric, getRecordItem(child.parentId)?.rubric)
  assert.equal(resolveMeritItem({ rubric: 8, subitem: 'Jurado de tesis' })?.id, child.id)
  assert.equal(resolveMeritItem({ rubric: 0, subitem: 'Jurado de tesis' }), undefined)
  assert.ok(childItems('asesoria-tesis').some(item => item.id === child.id))
})

test('guardar usa el identificador de la hoja y rechaza padres, otro rubro y etiquetas incompatibles', () => {
  const child: Merit = { ...merit, rubric: 8, itemId: 'jurado-tesis', subitem: 'Jurado de tesis' }
  assert.equal(applyMeritChanges(records, [child], [], faculty).merits[0].itemId, 'jurado-tesis')
  for (const invalid of [
    { ...child, itemId: 'asesoria-tesis', subitem: 'Asesoría de tesis' },
    { ...child, itemId: 'consejeria' },
    { ...child, rubric: 0 },
    { ...child, itemId: 'inexistente' },
  ]) assert.throws(() => applyMeritChanges(records, [invalid], [], faculty), /ítem válido/)
  assert.equal(records.merits[0].itemId, 'titulo-profesional')
})

test('sin convocatoria activa de su facultad permite editar, incluidas las cerradas', () => {
  for (const processes of [[], [{ ...process, status: 'Cerrada' as const }], [{ ...process, faculty: 'Otra facultad' }]]) {
    assert.equal(recordEditingAccess(processes, faculty, '2026-11-01').allowed, true)
    assert.doesNotThrow(() => applyMeritChanges({ ...records, presented: '2026-09-01' }, [], processes, faculty, '2026-11-01'))
  }
})

test('el plazo incluye apertura y cierre, independientemente de haber presentado', () => {
  for (const status of ['Abierta', 'En evaluación'] as const) {
    for (const today of ['2026-10-01', '2026-10-16', '2026-10-30']) {
      assert.equal(recordEditingAccess([{ ...process, status }], faculty, today).allowed, true)
      assert.doesNotThrow(() => applyMeritChanges({ ...records, presented: '2026-10-01' }, [], [{ ...process, status }], faculty, today))
    }
  }
})

test('fuera del plazo bloquea altas, modificaciones y bajas también al guardar', () => {
  for (const today of ['2026-09-30', '2026-10-31']) {
    assert.equal(recordEditingAccess([process], faculty, today).allowed, false)
    for (const merits of [[], [{ ...merit, description: 'Modificado' }], [merit, { ...merit, id: 'MER-2' }]]) {
      assert.throws(() => applyMeritChanges(records, merits, [process], faculty, today), /fuera del plazo/)
    }
  }
  assert.equal(recordEditingAccess([{ ...process, end: '2026-10-10' }, process], faculty, '2026-10-16').allowed, true)
})

test('editar un legajo presentado conserva el contenido que consulta la comisión, incluso al eliminar un mérito', () => {
  const state = createTestState()
  const before = structuredClone(state.records['D-003'])
  const originalDocuments = documentsFromRecords(state.records, state.teachers).filter(doc => doc.teacherId === 'D-003')
  state.records['D-003'] = applyMeritChanges(before, before.merits.slice(1), [process], faculty, '2026-10-16')
  const next = syncWorkspace(state)
  assert.deepEqual(next.records['D-003'].presentedMerits, before.merits)
  assert.deepEqual(documentsFromRecords(next.records, next.teachers).filter(doc => doc.teacherId === 'D-003'), originalDocuments)
  const second = applyMeritChanges(next.records['D-003'], [], [process], faculty, '2026-10-17')
  assert.deepEqual(second.presentedMerits, before.merits)
  assert.equal(isApplicationState({ ...next, records: { ...next.records, 'D-003': second } }), true)
  assert.equal(isRecords({ ...second, presentedMerits: [{ itemId: 'inexistente' }] }), false)
})
