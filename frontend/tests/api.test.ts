import test from 'node:test'
import assert from 'node:assert/strict'
import { createApi, ApiError } from '../src/api/client.ts'
import { serverSession } from '../src/auth/serverSession.ts'

test('API conserva cookies, filtros y enum JSON de evaluación', async () => {
  const calls: {url: string; init?: RequestInit}[] = []
  const api = createApi('', async (url, init) => { calls.push({url: String(url), init}); return Response.json({}) })
  await api.estadoEvaluacion('id/seguro', 'EnActa')
  assert.equal(calls[0].url, '/api/evaluaciones/id%2Fseguro/estado')
  assert.equal(calls[0].init?.body, '"EnActa"')
  assert.equal(calls[0].init?.credentials, 'include')
  await api.meritos('abc & def')
  assert.equal(calls[1].url, '/api/meritos?legajo_id=abc+%26+def')
})
test('logout acepta 204 y restaurar solo interpreta 401 como ausencia de sesión', async () => {
  await createApi('', async () => new Response(null, {status: 204})).logout()
  assert.equal(await serverSession(createApi('', async () => Response.json({error: 'Sesión vencida'}, {status:401}))).restore(), null)
  await assert.rejects(serverSession(createApi('', async () => Response.json({error: 'Sin permiso'}, {status:403}))).restore(), ApiError)
})
test('login y restauración mapean sus diferentes estructuras', async () => {
  const gateway = serverSession(createApi('', async url => Response.json(String(url).endsWith('/me') ? {usuario_id:'u',nombre:'Nombre',rol_activo:'Docente',roles:['Docente']} : {usuario:{id:'u',nombre:'Nombre'},rol_activo:'Docente',roles:['Docente']})))
  assert.deepEqual(await gateway.signIn('a@unp.edu.pe','password',false), await gateway.restore())
})
