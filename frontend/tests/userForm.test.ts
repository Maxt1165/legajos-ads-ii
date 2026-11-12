import test from 'node:test'
import assert from 'node:assert/strict'
import type { Docente, Rol, Usuario } from '../src/api/contracts.ts'
import { userDraft, userInput, validateUser } from '../src/features/admin/userForm.ts'

const roles: Rol[] = [{ id: 1, nombre: 'Administrador' }, { id: 2, nombre: 'Docente' }, { id: 3, nombre: 'Comisión de Evaluación' }]
const teachers: Docente[] = [{ id: 42, nombres: 'Docente', apellidos: 'De prueba', categoria: 'AUXILIAR', dni: '00000000', modalidad: 'Nombrado', regimen: null, fecha_nombramiento: '2020-01-01', departamento: 'Departamento de prueba', correo_institucional: 'docente@unp.edu.pe' }]
const admin: Usuario = { id: 7, nombre: 'admin', nombre_usuario: 'admin', correo_institucional: null, rol: 'Administrador', es_administrador: true, activo: true, docente_id: null }

test('crear requiere contraseña, rol y docente únicamente cuando corresponde', () => {
  const draft = userDraft(null)
  assert.ok(validateUser(draft, null, '7', roles, teachers).password)
  Object.assign(draft, { username: ' Nuevo@UNP.EDU.PE ', password: '12345678', confirmation: '12345678', role: 'Docente' })
  assert.ok(validateUser(draft, null, '7', roles, teachers).teacherId)
  draft.teacherId = '42'
  assert.deepEqual(validateUser(draft, null, '7', roles, teachers), {})
  assert.deepEqual(userInput(draft), { nombre_usuario: 'nuevo@unp.edu.pe', password: '12345678', rol: 'Docente', activo: true, docente_id: 42 })
  draft.role = 'Comisión de Evaluación'
  draft.teacherId = ''
  assert.deepEqual(validateUser(draft, null, '7', roles, teachers), {})
})
test('actualizar sin contraseña conserva la existente y permite desvincular docente', () => {
  const draft = userDraft(admin)
  assert.deepEqual(validateUser(draft, admin, '7', roles, teachers), {})
  assert.equal(userInput(draft).password, null)
  assert.equal(userInput(draft).docente_id, null)
  draft.password = '12345678'
  assert.ok(validateUser(draft, admin, '7', roles, teachers).confirmation)
})
test('protege cuenta propia y rechaza identidades y vínculos inválidos', () => {
  const draft = { ...userDraft(admin), active: false, role: 'Docente', teacherId: '999', username: 'a@gmail.com' }
  const errors = validateUser(draft, admin, '7', roles, teachers)
  assert.ok(errors.active)
  assert.ok(errors.role)
  assert.ok(errors.teacherId)
  assert.ok(errors.username)
  assert.equal(validateUser({ ...userDraft(admin), username: 'sin espacios' }, admin, '7', roles, teachers).username !== undefined, true)
  assert.ok(validateUser({ ...userDraft(admin), role: 'No existe' }, admin, '9', roles, teachers).role)
})
