import type * as D from './contracts.ts'
import type { Resource, Row, Filters, Catalogo, Decisiones, Cierre, Json } from './resources.ts'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

/** Solo rutas montadas por el backend actual. La sesión vive en la cookie HttpOnly. */
export function createApi(baseUrl = '', transport: typeof fetch = fetch) {
  const changeListeners = new Set<() => void>()
  const expiredListeners = new Set<() => void>()
  async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    let response: Response
    try {
      response = await transport(`${baseUrl.replace(/\/$/, '')}${path}`, {
        method, credentials: 'include',
        headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
    } catch { throw new ApiError(0, 'No se pudo conectar con el servidor. Inténtalo de nuevo.') }
    if (!response.ok) {
      if (response.status === 401 && path !== '/api/auth/login') expiredListeners.forEach(listener => listener())
      const error = await response.json().catch(() => null)
      throw new ApiError(response.status, typeof error?.error === 'string' ? error.error : `Error del servidor (${response.status}).`)
    }
    if (response.status === 204) return undefined as T
    try { return await response.json() as T }
    catch { throw new ApiError(response.status, 'El servidor devolvió una respuesta inválida. Actualiza la consulta antes de repetir la operación.') }
  }
  function query(values: Record<string, string | undefined>) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(values)) if (value?.trim()) params.set(key, value.trim())
    return params.size ? `?${params}` : ''
  }
  const list = (resource: Resource, filters: Filters = {}) => request<Row[]>(`/api/${resource}` + query(Object.fromEntries(Object.entries(filters).map(([k, v]) => [k, v === undefined ? undefined : String(v)]))))
  async function all(resource: Resource, filters: Filters = {}) {
    const result: Row[] = []
    for (let offset = 0; ; offset += 500) {
      const page = await list(resource, { ...filters, limit: 500, offset })
      result.push(...page)
      if (page.length < 500) return result
    }
  }
  return {
    list, all,
    invalidate() { changeListeners.forEach(listener => listener()) },
    onChanged(listener: () => void) { changeListeners.add(listener); return () => { changeListeners.delete(listener) } },
    get: (resource: Resource, id: number) => request<Row>(`/api/${resource}/${id}`),
    create: (resource: Resource, body: Record<string, Json>) => request<Row>(`/api/${resource}`, 'POST', body),
    update: (resource: Resource, id: number, body: Record<string, Json>) => request<Row>(`/api/${resource}/${id}`, 'PATCH', body),
    remove: (resource: Resource, id: number) => request<void>(`/api/${resource}/${id}`, 'DELETE'),
    catalogo: (id: number) => request<Catalogo>(`/api/tablas/${id}/catalogo`),
    calificar: (id: number, numero: number, decisiones?: Decisiones) => request<Json>(`/api/evaluaciones/${id}/rubros/${numero}/calificar`, 'POST', decisiones ? { decisiones } : {}),
    recalcular: (id: number) => request<Json>(`/api/evaluaciones/${id}/recalcular`, 'POST'),
    cerrar: (id: number, body: Cierre) => request<Json>(`/api/evaluaciones/${id}/cerrar`, 'POST', body),
    abrirLegajo: (docente_id: number, fecha_apertura: string) => request<Json>('/api/legajos/completo', 'POST', { docente_id, fecha_apertura, meritos: [] }),
    resultados: (id: number, vista: 'INFORMES_PUBLICADOS' | 'EVALUACIONES' = 'INFORMES_PUBLICADOS') => request<Json>(`/api/docentes/${id}/resultados?vista=${vista}`),
    publicar: (id: number) => request<Row>(`/api/informes/${id}/publicar`, 'POST'),
    actividad: () => request<Row[]>('/api/actividad'),
    onExpired(listener: () => void) {
      expiredListeners.add(listener)
      return () => { expiredListeners.delete(listener) }
    },
    login: (correo: string, password: string, recordar: boolean) => request<D.LoginResponse>('/api/auth/login', 'POST', { correo, password, recordar }),
    me: () => request<D.UsuarioAutenticado>('/api/auth/me'),
    logout: () => request<void>('/api/auth/logout', 'POST'),
    usuarios: (q?: string, rol?: string) => request<D.Usuario[]>('/api/admin/usuarios' + query({ q, rol })),
    crearUsuario: (body: D.UsuarioEntrada) => request<D.Usuario>('/api/admin/usuarios', 'POST', body),
    actualizarUsuario: (id: number, body: D.UsuarioEntrada) => request<D.Usuario>(`/api/admin/usuarios/${id}`, 'PUT', body),
    roles: () => request<D.Rol[]>('/api/admin/roles'),
    docentes: () => request<D.Docente[]>('/api/admin/docentes'),
  }
}
export type Api = ReturnType<typeof createApi>
