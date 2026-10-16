import test from 'node:test'
import assert from 'node:assert/strict'
import { authenticateDemo, demoSessionGateway, resolveSession } from '../src/auth/session.ts'
import { initialAdministration } from '../src/features/admin/model.ts'

const accounts = initialAdministration.users
test('CU00: accede con cada rol y rechaza credenciales y cuentas sin permisos', () => {
  for (const account of accounts) {
    const session = authenticateDemo(` ${account.email.toUpperCase()} `, 'Legajos2026!', accounts)
    assert.equal(resolveSession(session, accounts, false)?.role, account.roles[0])
  }
  assert.throws(() => authenticateDemo('noexiste@unp.edu.pe', 'Legajos2026!', accounts), /Usuario no encontrado/)
  assert.throws(() => authenticateDemo(accounts[0].email, 'incorrecta', accounts), /Contraseña incorrecta/)
  for (const changes of [{ active: false }, { roles: [] }]) {
    assert.throws(() => authenticateDemo(accounts[0].email, 'Legajos2026!', [{ ...accounts[0], ...changes }]), /permisos/)
  }
  assert.equal(resolveSession(null, accounts, false), null)
})

test('CU00: recuerda la sesión, restaura, cambia de perfil y cierra sin guardar contraseñas', async () => {
  function memoryStorage() {
    const values = new Map<string, string>()
    return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value) }, removeItem: (key: string) => { values.delete(key) }, values }
  }
  const local = memoryStorage()
  const tab = memoryStorage()
  const oldLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const oldTab = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: local })
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: tab })
  try {
    const first = await demoSessionGateway.signIn(accounts[0].email, 'Legajos2026!', accounts, false)
    assert.deepEqual(await demoSessionGateway.restore(), first)
    assert.equal(local.values.size, 0)
    tab.values.clear()
    assert.equal(await demoSessionGateway.restore(), null)
    await demoSessionGateway.signIn(accounts[0].email, 'Legajos2026!', accounts, true)
    assert.equal(tab.values.size, 0)
    const next = { accountId: accounts[1].id, role: accounts[1].roles[0] }
    await demoSessionGateway.switchAccount(next)
    assert.deepEqual(await demoSessionGateway.restore(), next)
    assert.ok([...local.values.values()].every(value => !value.includes('Legajos2026!')))
    await demoSessionGateway.signOut()
    assert.equal(await demoSessionGateway.restore(), null)
  } finally {
    if (oldLocal) Object.defineProperty(globalThis, 'localStorage', oldLocal)
    else Reflect.deleteProperty(globalThis, 'localStorage')
    if (oldTab) Object.defineProperty(globalThis, 'sessionStorage', oldTab)
    else Reflect.deleteProperty(globalThis, 'sessionStorage')
  }
})
