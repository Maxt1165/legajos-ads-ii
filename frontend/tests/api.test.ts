import test from 'node:test'
import assert from 'node:assert/strict'
import { createApi, ApiError } from '../src/api/client.ts'
import { serverSession } from '../src/auth/serverSession.ts'
import type { UsuarioAutenticado, UsuarioEntrada } from '../src/api/contracts.ts'

const me: UsuarioAutenticado = { usuario_id: 7, sesion_id: 21, nombre: 'Cuenta de prueba', rol_activo: 'Docente', es_administrador: false, docente_id: 42 }
const body: UsuarioEntrada = { nombre_usuario: 'cuenta', password: 'test-password', rol: 'Docente', activo: true, docente_id: 42 }

test('API activa: cookies, filtros codificados e identificadores numéricos', async () => {
  const calls: {url: string; init?: RequestInit}[] = []
  const api = createApi('/base/', async (url, init) => { calls.push({url: String(url), init}); return Response.json({}) })
  await api.usuarios(' prueba & uno ', 'Comisión de Evaluación')
  assert.equal(calls[0].url, '/base/api/admin/usuarios?q=prueba+%26+uno&rol=Comisi%C3%B3n+de+Evaluaci%C3%B3n')
  await api.crearUsuario(body)
  await api.actualizarUsuario(7, { ...body, password: null })
  await api.roles()
  await api.docentes()
  assert.deepEqual(calls.map(call => call.init?.method), ['GET', 'POST', 'PUT', 'GET', 'GET'])
  assert.ok(calls.every(call => call.init?.credentials === 'include'))
  assert.equal(calls[2].url, '/base/api/admin/usuarios/7')
  assert.deepEqual(JSON.parse(String(calls[1].init?.body)), body)
  assert.deepEqual(JSON.parse(String(calls[2].init?.body)), { ...body, password: null })
  assert.equal((calls[1].init?.headers as Record<string, string>)['Content-Type'], 'application/json')
  assert.equal(calls[3].url, '/base/api/admin/roles')
  assert.equal(calls[4].url, '/base/api/admin/docentes')
})
test('logout acepta 204; restaurar solo interpreta 401 como ausencia de sesión', async () => {
  await createApi('', async () => new Response(null, {status: 204})).logout()
  assert.equal(await serverSession(createApi('', async () => Response.json({error: 'Sesión vencida'}, {status:401}))).restore(), null)
  await assert.rejects(serverSession(createApi('', async () => Response.json({error: 'Sin permiso'}, {status:403}))).restore(), ApiError)
})
test('login consulta me y restaura rol único y vínculo docente del contrato nuevo', async () => {
  const calls: { url: string; init?: RequestInit }[] = []
  const gateway = serverSession(createApi('', async (url, init) => {
    calls.push({ url: String(url), init })
    return Response.json(String(url).endsWith('/me') ? me : { usuario: { id: 7, nombre: me.nombre }, rol_activo: 'Docente', roles: ['Docente'] })
  }))
  const session = await gateway.signIn(' CUENTA ', 'password', true)
  assert.deepEqual(calls.map(call => call.url), ['/api/auth/login', '/api/auth/me'])
  assert.deepEqual(JSON.parse(String(calls[0].init?.body)), { correo: 'cuenta', password: 'password', recordar: true })
  assert.deepEqual(session.actor, { id: '7', name: me.nombre, email: '', active: true, roles: ['Docente'], teacherId: '42' })
  assert.deepEqual(session, await gateway.restore())
})
test('sesión sin docente es válida y roles desconocidos se rechazan', async () => {
  const restored = await serverSession(createApi('', async () => Response.json({ ...me, rol_activo: 'Administrador', docente_id: null }))).restore()
  assert.equal(restored?.actor.teacherId, undefined)
  await assert.rejects(serverSession(createApi('', async () => Response.json({ ...me, rol_activo: 'Otro' }))).restore(), /sesión inválida/)
})
test('expiración notifica en peticiones protegidas, no por credenciales incorrectas', async () => {
  const api = createApi('', async () => Response.json({ error: 'Sin sesión' }, { status: 401 }))
  let expired = 0
  const unsubscribe = api.onExpired(() => { expired++ })
  await assert.rejects(api.login('cuenta', 'incorrecta', false), ApiError)
  assert.equal(expired, 0)
  await assert.rejects(api.usuarios(), ApiError)
  assert.equal(expired, 1)
  unsubscribe()
  await assert.rejects(api.me(), ApiError)
  assert.equal(expired, 1)
})
test('errores de red, servidor, formato y validación nunca se convierten en éxito', async () => {
  await assert.rejects(createApi('', async () => { throw new TypeError('offline') }).usuarios(), (error: unknown) => error instanceof ApiError && error.status === 0)
  for (const status of [403, 409, 422, 429, 500]) {
    await assert.rejects(createApi('', async () => Response.json({error: 'Mensaje del backend'}, {status})).crearUsuario(body),
      (error: unknown) => error instanceof ApiError && error.status === status && error.message === 'Mensaje del backend')
  }
  await assert.rejects(createApi('', async () => new Response('HTML', {status: 502})).roles(), /502/)
  await assert.rejects(createApi('', async () => new Response('HTML')).roles(), /respuesta inválida/)
})

test('recursos paginan todos los registros y preservan filtros numéricos', async () => {
  const urls: string[] = []
  const api = createApi('', async url => {
    urls.push(String(url))
    return Response.json(urls.length === 1 ? Array.from({length:500}, (_, id) => ({id})) : [{id:500}])
  })
  const rows = await api.all('presentaciones', {id_postulacion:42, q:'uno & dos'})
  assert.equal(rows.length, 501)
  assert.match(urls[0], /id_postulacion=42&q=uno\+%26\+dos&limit=500&offset=0$/)
  assert.match(urls[1], /offset=500$/)
})
test('calificar usa número de rubro y decisiones camelCase sin totales calculados localmente', async () => {
  const calls: {url:string; init?:RequestInit}[] = []
  const api = createApi('', async (url,init) => {calls.push({url:String(url),init});return Response.json({puntajeTotal:25})})
  const decisiones = {meritos:[{idPresentacion:19,cantidadAcreditada:1,aceptar:true,puntajeAsignado:25,justificacion:'Grado validado'}],pruebas:[{idPrueba:3,idSubRubro:7,puntaje:4}]}
  await api.calificar(8, 1, decisiones)
  await api.calificar(8, 2)
  await api.recalcular(8)
  await api.cerrar(8,{numero:1,recomendacion:'Sustento',contenido:{observaciones:'Texto'},publicar:false})
  assert.equal(calls[0].url,'/api/evaluaciones/8/rubros/1/calificar')
  assert.deepEqual(JSON.parse(String(calls[0].init?.body)),{decisiones})
  assert.deepEqual(JSON.parse(String(calls[1].init?.body)),{})
  assert.equal(calls[2].init?.body,undefined)
  assert.equal(calls[3].url,'/api/evaluaciones/8/cerrar')
  assert.ok(calls.every(c=>c.init?.method==='POST' && c.init.credentials==='include'))
})
test('alta, referencias documentales, resultados y publicación respetan contratos', async () => {
  const calls: {url:string; init?:RequestInit}[] = []
  const api = createApi('',async(url,init)=>{calls.push({url:String(url),init});return init?.method==='DELETE'?new Response(null,{status:204}):Response.json({})})
  await api.create('docentes',{nombres:'Ejemplo',id_departamento:12,fecha_asociado:null})
  await api.update('validaciones',2,{decision:false})
  await api.abrirLegajo(4,'2026-11-12')
  await api.resultados(4)
  await api.catalogo(7)
  await api.publicar(3)
  await api.remove('documentos',5)
  assert.deepEqual(calls.map(c=>c.url),['/api/docentes','/api/validaciones/2','/api/legajos/completo','/api/docentes/4/resultados?vista=INFORMES_PUBLICADOS','/api/tablas/7/catalogo','/api/informes/3/publicar','/api/documentos/5'])
  assert.deepEqual(JSON.parse(String(calls[1].init?.body)),{decision:false})
  assert.deepEqual(JSON.parse(String(calls[2].init?.body)),{docente_id:4,fecha_apertura:'2026-11-12',meritos:[]})
})
