import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { audit, canAccess, initialAdministration, isAdministration, processIssues, tableIssues } from '../src/features/admin/model.ts'
import { rubric, totalScore } from '../src/features/evaluation/model.ts'

test('las rutas de administración no se conceden a docentes o comisión', () => {
  for (const view of ['usuarios', 'tabla', 'procesos']) {
    assert.equal(canAccess(view, 'Docente'), false)
    assert.equal(canAccess(view, 'Comisión de Evaluación'), false)
    assert.equal(canAccess(view, 'Administrador'), true)
  }
  assert.equal(canAccess('consulta-resultados', 'Docente'), true)
  assert.equal(canAccess('consulta-resultados', 'Administrador'), false)
  assert.equal(canAccess('documentos', 'Docente'), false)
})

test('la tabla base respeta los once máximos del reglamento y sus criterios no los superan', () => {
  const table = initialAdministration.tables[0]
  assert.deepEqual(table.maxima, [25, 10, 10, 6, 10, 7, 3, 6, 9, 8, 6])
  assert.equal(totalScore(table.maxima), 100)
  assert.equal(table.minimum, 55)
  assert.deepEqual(tableIssues(table), [])
  assert.deepEqual(table.criteria.filter(c => c.rubric === 0).map(c => c.unit), [15, 20, 25])
  assert.ok(tableIssues({ ...table, criteria: [{ ...table.criteria[0], cap: 26 }] }).length)
  assert.ok(tableIssues({ ...table, criteria: [{ ...table.criteria[0], bonus: -1 }] }).length)
})

test('no permite publicar totales incorrectos ni grupos con reglas incompatibles', () => {
  const table = initialAdministration.tables[0]
  assert.ok(tableIssues({ ...table, maxima: table.maxima.map((n, i) => i === 0 ? 20 : n) }).length)
  const criteria = table.criteria.map((c, i) => i === 0 ? { ...c, exclusive: false } : c)
  assert.ok(tableIssues({ ...table, criteria }).some(message => message.includes('mismo grupo')))
})

test('las convocatorias validan período, duplicados y versión sin imponer transiciones normativas', () => {
  const process = initialAdministration.processes[0]
  assert.deepEqual(processIssues(process, initialAdministration), [])
  assert.ok(processIssues({ ...process, id: 'otra' }, initialAdministration).length)
  assert.ok(processIssues({ ...process, start: '2027-01-01', end: '2027-02-01' }, initialAdministration).length)
  assert.ok(processIssues({ ...process, start: '2026-11-01', end: '2026-10-01' }, initialAdministration).length)
  assert.deepEqual(processIssues({ ...process, status: 'Cerrada' }, initialAdministration), [])
})

test('la auditoría conserva el historial y agrega responsable, objeto y fecha', () => {
  const next = audit(initialAdministration, 'Administrador', 'Crear usuario', 'usuario@unp.edu.pe')
  assert.equal(initialAdministration.activity.length, 0)
  assert.equal(next.activity.length, 1)
  assert.equal(next.activity[0].actor, 'Administrador')
  assert.equal(next.activity[0].object, 'usuario@unp.edu.pe')
  assert.ok(Number.isFinite(Date.parse(next.activity[0].at)))
})

test('la recuperación rechaza datos incompletos y estructuras anidadas dañadas', () => {
  assert.equal(isAdministration(initialAdministration), true)
  for (const value of [null, {}, { ...initialAdministration, users: [] }, { ...initialAdministration, tables: [] }, { ...initialAdministration, users: [null] }, { ...initialAdministration, tables: [{ ...initialAdministration.tables[0], criteria: [null] }] }]) assert.equal(isAdministration(value), false)
})

test('el HTML de CU11/CU13 refleja los puntajes del reglamento y no declara ratificación por el umbral', () => {
  const html = readFileSync(new URL('../../docs/assets/CU11_CU14_InterfazColaboraciónSecuencia(BCE).html', import.meta.url), 'utf8')
  const source = html.split('<script>')[1].split('function wrap')[0]
  const cases = runInNewContext(`${source};CU`) as { id: string; rows: string[][]; foot: string }[]
  const results = cases.find(c => c.id === 'cu11')!
  assert.deepEqual(Array.from(results.rows, row => Number(row[2])), rubric.map(r => r[1]))
  assert.equal(totalScore(Array.from(results.rows, row => Number(row[1]))), 77.1)
  assert.match(results.foot, /no equivale a una resolución/)
  assert.deepEqual(Array.from(cases.find(c => c.id === 'cu13')!.rows, row => Number(row[1])), [15, 20, 25])
})

test('el informe transcribe máximos, cinco criterios departamentales e intervalos de encuesta', () => {
  const text = readFileSync(new URL('../../docs/InformeADS_II_Entrega_02.typ', import.meta.url), 'utf8')
  const maxima = [...text.matchAll(/\[\*\d+\. [^\n]+?\*\], \[(?:Máximo )?(\d+) puntos\]/g)].map(match => Number(match[1]))
  assert.deepEqual(maxima, rubric.map(r => r[1]))
  assert.match(text, /\[e\) Desempeño docente\], \[Máximo 1\.2 puntos\]/)
  assert.doesNotMatch(text, /\[2\.2 Experiencia\]|\[c\) Exposición Docente/)
  for (const interval of ['55 a 65', '66 a 75', '76 a 85', '86 a 100']) assert.ok(text.includes(`De ${interval} puntos`))
})
