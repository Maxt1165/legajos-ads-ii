import test from 'node:test'
import assert from 'node:assert/strict'
import { definitions, serialize } from '../src/features/connected/schema.ts'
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
