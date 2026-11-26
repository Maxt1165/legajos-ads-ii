import type { Role } from '../features/admin/model.ts'

export const routes = [
  { id: 'inicio', path: '/inicio', title: 'Inicio', description: 'Tu espacio de trabajo para acompañar cada etapa del legajo docente.' },
  { id: 'registro', path: '/mi-legajo', title: 'Mi legajo', description: 'Organiza tus méritos y la documentación que los acredita.' },
  { id: 'presentacion', path: '/mi-legajo/presentacion', title: 'Convocatorias', description: 'Revisa tus evidencias y confirma la presentación a una convocatoria.' },
  { id: 'estado', path: '/mi-legajo/seguimiento', title: 'Seguimiento del legajo', description: 'Consulta el avance del proceso y las observaciones de la comisión.' },
  { id: 'subsanacion', path: '/subsanaciones', title: 'Subsanaciones', description: 'Responde a las observaciones y remite las versiones corregidas.' },
  { id: 'resultados', path: '/resultados', title: 'Mis resultados', description: 'Consulta los puntajes publicados y el detalle de tu evaluación.' },
  { id: 'consulta', path: '/legajos', title: 'Legajos asignados', description: 'Busca y abre los expedientes de tu departamento.' },
  { id: 'documentos', path: '/legajos/documentos', title: 'Revisión documental', description: 'Revisa las evidencias y registra una decisión fundamentada.' },
  { id: 'calificacion', path: '/legajos/calificacion', title: 'Calificación', description: 'Valora los méritos, registra las pruebas y concluye la evaluación.' },
  { id: 'recomendaciones', path: '/legajos/recomendacion', title: 'Recomendación del comité', description: 'Registra una recomendación sustentada en los resultados.' },
  { id: 'informes', path: '/informes', title: 'Informes de evaluación', description: 'Consulta y publica los informes emitidos al concluir una evaluación.' },
  { id: 'docentes', path: '/docentes', title: 'Docentes y organización', description: 'Registra docentes y administra la organización académica.' },
  { id: 'usuarios', path: '/usuarios', title: 'Usuarios y roles', description: 'Administra las cuentas, sus roles y su ámbito de trabajo.' },
  { id: 'tabla', path: '/tabla-calificaciones', title: 'Tabla de calificaciones', description: 'Consulta los criterios y prepara nuevas versiones de la tabla.' },
  { id: 'procesos', path: '/procesos', title: 'Convocatorias', description: 'Gestiona los períodos de presentación y evaluación.' },
  { id: 'actividad', path: '/actividad', title: 'Actividad', description: 'Consulta las operaciones registradas y sus responsables.' },
  { id: 'componentes', path: '/sistema-visual', title: 'Identidad visual', description: 'La base visual compartida de Legajos.' },
] as const
export type RouteId = typeof routes[number]['id']
const aliases: Record<string, RouteId> = { '/registrar-legajo': 'registro', '/presentar-legajo': 'presentacion', '/estado-legajo': 'estado', '/subsanar-observaciones': 'subsanacion', '/consultar-legajos': 'consulta', '/validar-documentacion': 'documentos', '/calificar-legajo': 'calificacion', '/recomendaciones': 'recomendaciones', '/mi-evaluacion': 'resultados', '/consultar-resultados': 'resultados' }
export function readRoute(hash = window.location.hash) {
  const [path, query] = hash.replace(/^#/, '').split('?')
  const id = routes.find(r => r.path === path)?.id ?? aliases[path] ?? (path === '' || path === '/' ? 'inicio' : null)
  return { id, teacherId: new URLSearchParams(query).get('docente') }
}
export function readRouteParam(key: string, hash = window.location.hash) {
  const [, query] = hash.replace(/^#/, '').split('?')
  return new URLSearchParams(query).get(key)
}
export function href(id: RouteId, teacherId?: string) {
  return `#${routes.find(r => r.id === id)!.path}${teacherId ? `?docente=${encodeURIComponent(teacherId)}` : ''}`
}
export const menuFor = (role: Role): RouteId[] => role === 'Docente' ? ['inicio', 'registro', 'presentacion', 'resultados'] : role === 'Administrador' ? ['inicio', 'usuarios', 'docentes', 'procesos', 'tabla', 'informes', 'actividad'] : ['inicio', 'consulta', 'documentos', 'calificacion', 'informes', 'actividad']
