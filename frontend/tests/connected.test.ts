import test from 'node:test'
import assert from 'node:assert/strict'
import { commissionConflictError, definitions, serialize, sortComisionesDesc, sortConvocatoriasDesc } from '../src/features/connected/schema.ts'
import { specificData } from '../src/features/connected/meritDetails.ts'
import { belongsToRubro } from '../src/features/connected/evaluationModel.ts'
import type { Rubro } from '../src/api/resources.ts'

test('formularios convierten IDs, null y booleanos sin enviar relaciones inmutables al editar', () => {
  assert.deepEqual(serialize(definitions.validaciones.fields,{id_presentacion_m:'12',decision:'false'},false),{id_presentacion_m:12,decision:false})
  assert.deepEqual(serialize(definitions.validaciones.fields,{id_presentacion_m:'12',decision:''},true),{decision:null})
  assert.throws(()=>serialize(definitions.validaciones.fields,{id_presentacion_m:'x',decision:'true'},false),/número inválido/)
  assert.throws(()=>serialize(definitions.docentes.fields,{},false),/Completa/)
})
test('datos específicos conservan propiedades ajenas y booleanos false sin inventar evidencia', () => {
  assert.deepEqual(specificData({}),{})
  const previous = {evento:{nombre:'Congreso',extranjero:true},otro:{referencia:'constancia'}}
  const data = specificData({'evento.extranjero':'false','encuesta.resultado':'0'},previous)
  assert.deepEqual(data,{evento:{nombre:'Congreso',extranjero:false},otro:{referencia:'constancia'},encuesta:{resultado:0}})
  assert.equal(previous.evento.extranjero,true)
})
test('clasifica méritos por IDs reales del árbol, no por número del rubro ni posición', () => {
  const rubro: Rubro = {id:95,numero:1,denominacion:'Grados',subrubros:[{id:103,id_rubro:95,descripcion:'Grado',items:[]},{id:104,id_rubro:95,descripcion:'Otro',items:[{id:301,id_sub_rubro:104,descripcion:'Ítem',puntaje_por_unidad:2}]}]}
  assert.equal(belongsToRubro({id:1,id_sub_rubro:103,id_item:null},rubro),true)
  assert.equal(belongsToRubro({id:2,id_sub_rubro:null,id_item:301},rubro),true)
  assert.equal(belongsToRubro({id:3,id_sub_rubro:1,id_item:null},rubro),false)
})
test('detecta conflicto de interés entre evaluadores y postulantes sin permitir autoasignación', () => {
  const choices = {
    comisiones: [{ id: 10, id_convocatoria: 1, id_departamento: 2 }, { id: 11, id_convocatoria: 2, id_departamento: 2 }],
    usuarios: [{ id: 50, docente_id: 7, nombre: 'Eval Siete' }, { id: 51, docente_id: 99, nombre: 'Eval Externo' }],
    legajos: [{ id: 100, id_docente: 7 }],
    postulaciones: [{ id: 200, id_convocatoria: 1, id_legajo: 100 }],
    'miembros-comision': [
      { id: 300, id_comision: 10, id_usuario: 50, fecha_incorporacion: '2026-11-01', fecha_termino: null },
      { id: 301, id_comision: 11, id_usuario: 50, fecha_incorporacion: '2025-05-01', fecha_termino: '2025-08-01' },
    ],
  }
  assert.match(commissionConflictError('miembros-comision', { id_comision: '10', id_usuario: '50' }, choices, false, '2026-11-25') ?? '', /Conflicto de interés/)
  assert.equal(commissionConflictError('miembros-comision', { id_comision: '11', id_usuario: '50' }, choices, false, '2026-11-25'), null)
  assert.equal(commissionConflictError('miembros-comision', { id_comision: '10', id_usuario: '51' }, choices, false, '2026-11-25'), null)
  assert.equal(commissionConflictError('miembros-comision', { id_comision: '10', id_usuario: '50', fecha_termino: '2026-11-25' }, choices, true, '2026-11-25'), null)
  assert.match(commissionConflictError('asignaciones-comision', { id_postulacion: '200', id_comision: '10' }, choices, false, '2026-11-25') ?? '', /Conflicto de interés/)
  assert.equal(commissionConflictError('asignaciones-comision', { id_postulacion: '200', id_comision: '11' }, choices, false, '2026-11-25'), null)
})
test('ordena convocatorias de más reciente a más antigua por fecha_apertura y luego id', () => {
  const ordered = sortConvocatoriasDesc([
    { id: 1, fecha_apertura: '2025-05-05T08:00:00-05:00' },
    { id: 2, fecha_apertura: '2026-05-04T08:00:00-05:00' },
    { id: 3, fecha_apertura: '2026-11-25T09:00:00-05:00' },
    { id: 4, fecha_apertura: '2026-11-25T09:00:00-05:00' },
  ])
  assert.deepEqual(ordered.map(c => c.id), [4, 3, 2, 1])
})
test('ordena comisiones de más reciente a más antigua por fecha_instalacion o fecha_apertura', () => {
  const ordered = sortComisionesDesc(
    [
      { id: 1, id_convocatoria: 10, fecha_instalacion: '2025-05-09' },
      { id: 2, id_convocatoria: 11, fecha_instalacion: null },
      { id: 3, id_convocatoria: 12, fecha_instalacion: '2026-11-25' },
    ],
    [
      { id: 10, fecha_apertura: '2025-05-05T08:00:00-05:00' },
      { id: 11, fecha_apertura: '2026-11-20T08:00:00-05:00' },
      { id: 12, fecha_apertura: '2026-11-24T08:00:00-05:00' },
    ],
  )
  assert.deepEqual(ordered.map(c => c.id), [3, 2, 1])
})
