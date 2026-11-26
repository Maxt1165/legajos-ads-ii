import test from 'node:test'
import assert from 'node:assert/strict'
import { departmentsOfFaculty, emptyOrgSelection, emptyRubricSelection, itemsOfSubrubro, matchesOrg, matchesRubric, orgScope, rubricScope, subrubrosOfRubro } from '../src/features/connected/cascade.ts'

const facultades = [{ id: 1, nombre: 'Ciencias' }, { id: 2, nombre: 'Letras' }]
const departamentos = [{ id: 10, id_facultad: 1 }, { id: 11, id_facultad: 1 }, { id: 20, id_facultad: 2 }]
const rubros = [{ id: 100, numero: 2 }, { id: 200, numero: 9 }]
const subrubros = [{ id: 110, id_rubro: 100 }, { id: 111, id_rubro: 100 }, { id: 210, id_rubro: 200 }]
const items = [{ id: 1100, id_sub_rubro: 110 }, { id: 1101, id_sub_rubro: 110 }, { id: 2100, id_sub_rubro: 210 }]

test('cada nivel de la cascada limita las opciones del siguiente', () => {
  assert.deepEqual(departmentsOfFaculty(departamentos, '1').map(d => d.id), [10, 11])
  assert.deepEqual(subrubrosOfRubro(subrubros, '100').map(s => s.id), [110, 111])
  assert.deepEqual(itemsOfSubrubro(items, '110').map(i => i.id), [1100, 1101])
  assert.deepEqual(departmentsOfFaculty(departamentos, '').map(d => d.id), [10, 11, 20])
})

test('el filtro más específico prevalece sobre el nivel superior', () => {
  assert.equal(matchesOrg(emptyOrgSelection, { facultad: '1', departamento: '10' }), true)
  assert.equal(matchesOrg({ facultad: '1', departamento: '' }, { facultad: '2', departamento: '10' }), false)
  assert.equal(matchesOrg({ facultad: '2', departamento: '10' }, { facultad: '2', departamento: '10' }), true)
  assert.equal(matchesOrg({ facultad: '1', departamento: '11' }, { facultad: '1', departamento: '10' }), false)
  assert.equal(matchesRubric(emptyRubricSelection, { rubro: '100', subrubro: '110', item: '1100' }), true)
  assert.equal(matchesRubric({ rubro: '100', subrubro: '', item: '' }, { rubro: '200', subrubro: '210', item: '2100' }), false)
  assert.equal(matchesRubric({ rubro: '200', subrubro: '210', item: '2100' }, { rubro: '200', subrubro: '210', item: '2100' }), true)
  assert.equal(matchesRubric({ rubro: '', subrubro: '110', item: '1101' }, { rubro: '100', subrubro: '110', item: '1100' }), false)
})

test('resuelve la jerarquía de cada lista desde sus relaciones', () => {
  const choices = { facultades, departamentos, rubros, subrubros, items, convocatorias: [{ id: 5, id_facultad: 2 }] }
  assert.deepEqual(orgScope('docentes', { id: 1, id_departamento: 11 }, choices), { facultad: '1', departamento: '11' })
  assert.deepEqual(orgScope('departamentos', { id: 20, id_facultad: 2 }, choices), { facultad: '2', departamento: '20' })
  assert.deepEqual(orgScope('comisiones', { id: 3, id_departamento: 10, id_convocatoria: 5 }, choices), { facultad: '1', departamento: '10' })
  assert.deepEqual(rubricScope('subrubros', { id: 111, id_rubro: 100 }, choices), { rubro: '100', subrubro: '111', item: '' })
  assert.deepEqual(rubricScope('items', { id: 1101, id_sub_rubro: 110 }, choices), { rubro: '100', subrubro: '110', item: '1101' })
})
