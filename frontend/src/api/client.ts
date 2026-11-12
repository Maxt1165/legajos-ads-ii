import type * as D from './contracts.ts'
export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}
export function createApi(baseUrl = '', transport: typeof fetch = fetch) {
  async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    let response: Response
    try { response = await transport(`${baseUrl.replace(/\/$/, '')}${path}`, { method, credentials: 'include', headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }) }
    catch { throw new ApiError(0, 'No se pudo conectar con el servidor.') }
    if (!response.ok) {
      const error = await response.json().catch(() => null)
      throw new ApiError(response.status, typeof error?.error === 'string' ? error.error : `Error del servidor (${response.status}).`)
    }
    if (response.status === 204) return undefined as T
    return response.json() as Promise<T>
  }
  const id = encodeURIComponent
  const query = (values: Record<string, string | undefined>) => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(values)) if (value !== undefined && value !== '') params.set(key, value)
    return params.size ? `?${params}` : ''
  }
  return {
    login: (correo: string, password: string, recordar: boolean) => request<D.LoginResponse>('/api/auth/login', 'POST', { correo, password, recordar }),
    me: () => request<D.UsuarioAutenticado>('/api/auth/me'),
    logout: () => request<void>('/api/auth/logout', 'POST'),
    usuarios: (q?: string, rol?: string) => request<D.Usuario[]>('/api/admin/usuarios'+query({q,rol})),
    crearUsuario: (body: D.UsuarioEntrada) => request<D.Usuario>('/api/admin/usuarios','POST',body),
    actualizarUsuario: (key: string, body: D.UsuarioEntrada) => request<D.Usuario>(`/api/admin/usuarios/${id(key)}`,'PUT',body),
    roles: () => request<D.Rol[]>('/api/admin/roles'),
    docentes: () => request<D.Docente[]>('/api/admin/docentes'),
    facultades: () => request<D.Facultad[]>('/api/admin/facultades'),
    convocatorias: (q?: string) => request<D.Convocatoria[]>('/api/admin/convocatorias'+query({q})),
    crearConvocatoria: (body: D.NuevaConvocatoria) => request<D.Convocatoria>('/api/admin/convocatorias','POST',body),
    estadoConvocatoria: (key: string, estado: string) => request<D.Convocatoria>(`/api/admin/convocatorias/${id(key)}/estado`,'PUT',{estado}),
    tablas: () => request<D.TablaCalificaciones[]>('/api/admin/tablas'),
    tabla: (key: string) => request<D.DetalleTabla>(`/api/admin/tablas/${id(key)}`),
    publicarTabla: (key: string) => request<D.TablaCalificaciones>(`/api/admin/tablas/${id(key)}/publicar`,'PUT'),
    actividad: (q?: string) => request<D.RegistroActividad[]>('/api/actividad'+query({q})),
    legajos: () => request<D.LegajoDocente[]>('/api/legajos'),
    crearLegajos: (body: D.NuevaLegajo) => request<D.LegajoDocente>('/api/legajos', 'POST', body),
    meritos: (legajo_id: string) => request<D.RegistroMerito[]>('/api/meritos'+query({legajo_id})),
    crearMeritos: (body: D.NuevoMerito) => request<D.RegistroMerito>('/api/meritos', 'POST', body),
    documentos: (merito_id: string) => request<D.VersionDocumento[]>('/api/documentos'+query({merito_id})),
    crearDocumentos: (body: D.NuevoDocumento) => request<D.VersionDocumento>('/api/documentos', 'POST', body),
    evaluaciones: () => request<D.Evaluacion[]>('/api/evaluaciones'),
    crearEvaluaciones: (body: D.NuevaEvaluacion) => request<D.Evaluacion>('/api/evaluaciones', 'POST', body),
    comisiones: () => request<D.ComisionEvaluadora[]>('/api/comisiones'),
    crearComisiones: (body: D.NuevaComision) => request<D.ComisionEvaluadora>('/api/comisiones', 'POST', body),
    validaciones: (documento_id: string) => request<D.Validacion[]>('/api/validaciones'+query({documento_id})),
    crearValidaciones: (body: D.NuevaValidacion) => request<D.Validacion>('/api/validaciones', 'POST', body),
    observaciones: (legajo_id: string) => request<D.Observacion[]>('/api/observaciones'+query({legajo_id})),
    crearObservaciones: (body: D.NuevaObservacion) => request<D.Observacion>('/api/observaciones', 'POST', body),
    items: (rubro_id: string) => request<D.Item[]>('/api/items'+query({rubro_id})),
    crearItems: (body: D.ItemEntrada) => request<D.Item>('/api/items', 'POST', body),
    criterios: (item_id: string) => request<D.CriterioCalificacion[]>('/api/criterios-calificacion'+query({item_id})),
    crearCriterios: (body: D.CriterioEntrada) => request<D.CriterioCalificacion>('/api/criterios-calificacion', 'POST', body),
    actualizarMerito: (key: string, body: D.MeritoActualizar) => request<D.RegistroMerito>(`/api/meritos/${id(key)}`, 'PUT', body),
    actualizarItem: (key: string, body: D.ItemEntrada) => request<D.Item>(`/api/items/${id(key)}`, 'PUT', body),
    actualizarCriterio: (key: string, body: D.CriterioEntrada) => request<D.CriterioCalificacion>(`/api/criterios-calificacion/${id(key)}`, 'PUT', body),
    eliminarLegajo: (key: string) => request<void>(`/api/legajos/${id(key)}`, 'DELETE'),
    eliminarMerito: (key: string) => request<void>(`/api/meritos/${id(key)}`, 'DELETE'),
    eliminarDocumento: (key: string) => request<void>(`/api/documentos/${id(key)}`, 'DELETE'),
    eliminarItem: (key: string) => request<void>(`/api/items/${id(key)}`, 'DELETE'),
    eliminarCriterio: (key: string) => request<void>(`/api/criterios-calificacion/${id(key)}`, 'DELETE'),
    legajo: (key: string) => request<D.LegajoDocente>(`/api/legajos/${id(key)}`),
    item: (key: string) => request<D.Item>(`/api/items/${id(key)}`),
    criterio: (key: string) => request<D.CriterioCalificacion>(`/api/criterios-calificacion/${id(key)}`),
    estadoLegajo: (key: string, estado: string) => request<D.LegajoDocente>(`/api/legajos/${id(key)}/estado`, 'PATCH', {estado}),
    evaluacionLegajo: (key: string) => request<D.Evaluacion>(`/api/evaluaciones/legajo/${id(key)}`),
    puntajes: (key: string) => request<D.PuntajeRubro[]>(`/api/evaluaciones/${id(key)}/puntajes`),
    asignarPuntaje: (key: string, body: D.PuntajeEntrada) => request<D.PuntajeRubro>(`/api/evaluaciones/${id(key)}/puntaje`, 'PUT', body),
    estadoEvaluacion: (key: string, estado: 'Completa' | 'EnActa') => request<D.Evaluacion>(`/api/evaluaciones/${id(key)}/estado`, 'PUT', estado),
    miembros: (key: string) => request<D.MiembroComision[]>(`/api/comisiones/${id(key)}/miembros`),
    agregarMiembro: (key: string, body: D.NuevoMiembro) => request<D.MiembroComision>(`/api/comisiones/${id(key)}/miembros`, 'POST', body),
    corregirObservacion: (key: string, corregido: boolean) => request<D.Observacion>(`/api/observaciones/${id(key)}/corregir`, 'PUT', {corregido}),
    resultados: (docente_id?: string, convocatoria_id?: string) => request<D.ResultadoLegajo[]>('/api/resultados'+query({docente_id,convocatoria_id})),
    resultadoLegajo: (key: string) => request<D.ResultadoLegajo>(`/api/resultados/legajo/${id(key)}`),
  }
}
export type Api = ReturnType<typeof createApi>
