import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

// Load TSX using the project's existing Vite pipeline, without a test-only UI dependency.
test('componentes y pantallas conservan semántica accesible y soportan datos vacíos', async t => {
  const vite = await createServer({ cacheDir: 'node_modules/.vite-tests', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom' })
  try {
    const ui = await vite.ssrLoadModule('/src/components/ui/index.tsx')
    await t.test('campos mantienen etiqueta, ayuda externa, error y obligatoriedad', () => {
      for (const name of ['Input', 'Select', 'Textarea', 'Checkbox']) {
        const html = renderToStaticMarkup(createElement(ui[name], { label: 'Campo requerido', required: true, hint: 'Ayuda', error: 'Revisa el valor', 'aria-describedby': 'ayuda-externa' }))
        const id = html.match(/<label[^>]*for="([^"]+)"/)?.[1]
        assert.ok(id, name)
        assert.ok(html.includes(`id="${id}"`), name)
        assert.ok(html.includes(`aria-describedby="${id}-hint ${id}-error ayuda-externa"`), name)
        assert.match(html, /aria-invalid="true"/)
        assert.match(html, /required=""/)
      }
    })
    await t.test('acciones conservan semántica de botón, enlace y región de estado', () => {
      assert.match(renderToStaticMarkup(createElement(ui.Button, null, 'Acción')), /type="button"/)
      assert.match(renderToStaticMarkup(createElement(ui.ActionLink, { href: '/archivo', download: 'archivo.pdf' }, 'Descargar')), /<a[^>]*download="archivo.pdf"/)
      const feedback = renderToStaticMarkup(createElement(ui.FormFeedback, { error: 'Fallo', message: 'Éxito anterior' }))
      assert.match(feedback, /role="alert"/)
      assert.doesNotMatch(feedback, /Éxito anterior/)
      const tabs = renderToStaticMarkup(createElement(ui.TaskTabs, { label: 'Tareas', active: 'a', items: [{ id: 'a', label: 'Actual', href: '#a' }, { id: 'b', label: 'Otra', href: '#b' }] }))
      assert.equal((tabs.match(/aria-current="page"/g) ?? []).length, 1)
      assert.match(renderToStaticMarkup(createElement(ui.TableContainer, { label: 'Puntajes' }, 'Tabla')), /tabindex="0" role="region"/)
    })
    const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
    await t.test('sin servicio, el login no permite ingresar ni muestra perfiles ficticios', () => {
      const html = renderToStaticMarkup(createElement(App))
      assert.match(html, /El acceso no está disponible/)
      assert.match(html, /<button[^>]*disabled=""[^>]*>Ingresar/)
      assert.doesNotMatch(html, /Perfil de trabajo|Ana Torres|Legajos2026/)
    })
    const { UserForm } = await vite.ssrLoadModule('/src/features/admin/UserForm.tsx')
    await t.test('crear cuenta exige contraseña y selecciona un solo rol', () => {
      const html = renderToStaticMarkup(createElement(UserForm, {
        api: {}, user: null, actorId: '7', roles: [{ id: 1, nombre: 'Administrador' }], teachers: [],
        onSaved: async () => {}, onCancel() {}, onBusyChange() {}, onDirty() {},
      }))
      assert.match(html, /Contraseña inicial/)
      assert.match(html.match(/<input[^>]*name="new-password"[^>]*>/)?.[0] ?? '', /required=""/)
      assert.match(html.match(/<input[^>]*name="confirm-password"[^>]*>/)?.[0] ?? '', /required=""/)
      assert.doesNotMatch(html, /type="checkbox"|Departamento asignado/)
      assert.match(html, /Registrar usuario/)
    })
    await t.test('edición propia conserva contraseña y bloquea desactivación o cambio de rol', () => {
      const html = renderToStaticMarkup(createElement(UserForm, {
        api: {}, user: { id: 7, nombre_usuario: 'admin', rol: 'Administrador', activo: true, docente_id: null },
        actorId: '7', roles: [{ id: 1, nombre: 'Administrador' }], teachers: [],
        onSaved: async () => {}, onCancel() {}, onBusyChange() {}, onDirty() {},
      }))
      assert.equal((html.match(/<select[^>]*disabled=""/g) ?? []).length, 2)
      assert.match(html, /Déjala vacía para conservar/)
      assert.doesNotMatch(html.match(/<input[^>]*name="new-password"[^>]*>/)?.[0] ?? '', /required=""/)
    })
    const { AdminScreens } = await vite.ssrLoadModule('/src/features/admin/AdminScreens.tsx')
    const { createEmptyState } = await vite.ssrLoadModule('/src/app/state.ts')
    await t.test('administración vacía se renderiza sin asumir tablas o docentes precargados', () => {
      const props = { state: createEmptyState().administration, teachers: [], save() {}, actor: { id: 'test', name: 'Cuenta de prueba', email: 'test@example.test', active: true, roles: ['Administrador'] } }
      for (const view of ['usuarios', 'tabla', 'procesos', 'actividad']) {
        const html = renderToStaticMarkup(createElement(AdminScreens, { ...props, view }))
        assert.ok(html.length > 0)
        assert.doesNotMatch(html, /undefined|NaN/)
      }
      assert.match(renderToStaticMarkup(createElement(AdminScreens, { ...props, view: 'tabla' })), /Sin tablas de calificación/)
    })
  } finally {
    await vite.close()
  }
})
