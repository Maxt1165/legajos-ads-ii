import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveSession } from '../src/auth/session.ts'
import type { Account } from '../src/features/admin/model.ts'

const actor: Account = { id: 'cuenta-prueba', name: 'Usuario de prueba', email: 'prueba@example.test', roles: ['Docente'], active: true }
test('sin sesión explícita no selecciona una cuenta automáticamente', () => {
  assert.equal(resolveSession(null), null)
})
test('la sesión requiere cuenta activa y un rol asignado', () => {
  assert.equal(resolveSession({ actor, role: 'Docente' })?.actor.id, actor.id)
  assert.equal(resolveSession({ actor, role: 'Administrador' }), null)
  assert.equal(resolveSession({ actor: { ...actor, active: false }, role: 'Docente' }), null)
  assert.equal(resolveSession({ actor: { ...actor, roles: [] }, role: 'Docente' }), null)
})
