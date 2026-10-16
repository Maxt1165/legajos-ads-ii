import { rubric, totalScore } from '../evaluation/model.ts'

export type Role = 'Docente' | 'Comisión de Evaluación' | 'Administrador'
export type AdminView = 'consulta-resultados' | 'usuarios' | 'tabla' | 'procesos' | 'actividad'
export type Account = { id: string; name: string; email: string; roles: Role[]; active: boolean; teacherId?: string; department?: string }
export type Criterion = { id: string; tableId?: string; rubricId?: string; itemId?: string; rubric: number; subitem: string; name: string; unit: number; cap: number; group: string; groupCap: number; exclusive: boolean; bonus: number; restriction: string }
export type RubricConfig = { id: string; tableId: string; index: number; name: string; maximum: number }
export type TableVersion = { id: string; name: string; from: string; to: string; status: 'Borrador' | 'Vigente'; maxima: number[]; minimum: number; criteria: Criterion[]; rubrics?: RubricConfig[] }
export type Process = { id: string; code: string; faculty: string; type: 'Ratificación' | 'Promoción'; start: string; end: string; resolution: string; tableId: string; status: 'Abierta' | 'En evaluación' | 'Cerrada' }
export type Activity = { id: string; at: string; actor: string; actorId?: string; objectId?: string; objectType?: string; operation: string; object: string }
export type Permission = { id: string; view: string }
export type RoleDefinition = { id: Role; permissionIds: string[] }
export type EvaluatingCommission = { id: string; processId: string; department: string; teacherIds: string[] }
export type CommissionMember = { id: string; userId?: string; teacherId?: string; commissionId: string; active: boolean }
export type Administration = { version: 1; users: Account[]; tables: TableVersion[]; processes: Process[]; activity: Activity[]; permissions?: Permission[]; roleDefinitions?: RoleDefinition[]; commissions?: EvaluatingCommission[]; members?: CommissionMember[] }
const criterion = (id: string, index: number, subitem: string, name: string, unit: number, cap: number, group = id, groupCap = cap, exclusive = false, bonus = 0, restriction = ''): Criterion => ({ id, rubric: index, subitem, name, unit, cap, group, groupCap, exclusive, bonus, restriction })
export const initialAdministration: Administration = {
  version: 1,
  users: [
    { id: 'U-001', name: 'Ana Torres Vásquez', email: 'atorres@unp.edu.pe', roles: ['Docente'], active: true, teacherId: 'D-001' },
    { id: 'U-002', name: 'Comisión de Ingeniería Informática', email: 'comision.informatica@unp.edu.pe', roles: ['Comisión de Evaluación'], active: true, department: 'Ingeniería Informática' },
    { id: 'U-003', name: 'Administración de Legajos', email: 'legajos@unp.edu.pe', roles: ['Administrador'], active: true },
    { id: 'U-004', name: 'Elena García Flores', email: 'egarcia@unp.edu.pe', roles: ['Docente'], active: true, teacherId: 'D-003' },
    { id: 'U-005', name: 'Diego Castillo Pérez', email: 'dcastillo@unp.edu.pe', roles: ['Docente'], active: true, teacherId: 'D-004' },
    { id: 'U-006', name: 'Luis Mendoza Ruiz', email: 'lmendoza@unp.edu.pe', roles: ['Docente'], active: true, teacherId: 'D-002' },
  ],
  tables: [{ id: 'T-2016', name: 'Reglamento UNP 2016', from: '2016-01-01', to: '2026-12-31', status: 'Vigente', maxima: rubric.map(r => r[1]), minimum: 55, criteria: [
    criterion('titulo', 0, 'Grado académico', 'Título profesional', 15, 25, 'grado', 25, true),
    criterion('maestria', 0, 'Grado académico', 'Maestro o Magíster', 20, 25, 'grado', 25, true),
    criterion('doctor', 0, 'Grado académico', 'Doctor', 25, 25, 'grado', 25, true),
    criterion('panel', 1, 'Eventos académicos', 'Panelista o moderador', .7, 4, 'eventos', 4, false, .5, 'Evento obtenido en la categoría; bonificación extranjera O internacional, una sola vez.'),
    criterion('ponente', 1, 'Eventos académicos', 'Ponente', 1, 4, 'eventos', 4, false, .5, 'Evento obtenido en la categoría; bonificación extranjera O internacional, una sola vez.'),
    ...[.3, .5, 1, 1.5].map((unit, i) => criterion(`cap-${i}`, 1, 'Capacitaciones universitarias', ['Menos de 40 horas', '40 horas a 3 meses', '3 meses a menos de 1 año', 'Más de 1 año académico'][i], unit, 6, 'capacitaciones', 6, false, .5, 'Posterior a la categoría. Bonificación: extranjero y calificación en institución pública o universidad acreditada. Exactamente 3 meses o 1 año: requiere criterio institucional.')),
    criterion('semestres', 1, 'Capacitaciones universitarias', 'Semestre concluido de posgrado', .5, 3, 'capacitaciones', 6, false, 0, 'La interacción entre tope y bonificación extranjera requiere criterio institucional.'),
    ...[3.5, 7, 10].map((unit, i) => criterion(`investigacion-${i}`, 2, 'Investigaciones', ['Un trabajo de investigación', 'Dos trabajos de investigación', 'Tres o más trabajos de investigación'][i], unit, 10, 'investigaciones', 10, true, 0, 'Investigaciones verificadas desde la adquisición de la categoría; seleccionar un solo tramo.')),
    criterion('tesina', 2, 'Investigaciones', 'Tesis o tesina', 1, 10, 'investigaciones', 10, true, 0, 'La combinación con investigaciones requiere decisión institucional; registrar ajuste justificado cuando corresponda.'),
    ...['Asistencia a clases', 'Asistencia a reuniones', 'Cumplimiento en reuniones', 'Tareas y actas', 'Desempeño docente'].map((name, i) => criterion(`informe-${i}`, 3, 'Informe departamental', name, 1.2, 1.2, `informe-${i}`, 1.2, false, 0, 'Solo 100 % otorga automáticamente 1.2; valores intermedios requieren valoración de la comisión.')),
    ...[.2, .3, .3, .5, .8, 1].map((unit, i) => criterion(`cargo-${i}`, 5, 'Desempeño de cargos', ['Secretaría académica, dirección de escuela o laboratorio', 'Jefatura de Departamento', 'Jefatura de Oficina Central o Instituto', 'Decanato', 'Vicerrectorado', 'Rectorado'][i], unit, 5, 'cargos', 5, false, 0, 'Cantidad en años de ejercicio durante la categoría. Las fracciones requieren duración verificada; no sumar simultaneidad no resuelta.')),
    criterion('organizador', 5, 'Organización de eventos', 'Directivo u organizador', .5, 2, 'organizacion', 2, false, 0, 'Realizado durante la categoría evaluada.'),
    criterion('modulo', 6, 'Material de enseñanza', 'Módulo', 1, 3, 'materiales', 3, false, 0, 'Bibliotecas, pares, Consejo de Facultad e Instituto de Investigación.'),
    criterion('libro', 6, 'Material de enseñanza', 'Libro', 3, 3, 'materiales', 3),
    ...[1, 2, 3].map((unit, i) => criterion(`idioma-${i}`, 7, 'Idioma certificado', ['Básico', 'Intermedio', 'Avanzado'][i], unit, 3, 'idioma', 3, true, 0, 'Agrupar por idioma distinto del materno; certificación acreditada. Máximo 6 entre idiomas.')),
    criterion('consejeria', 8, 'Consejería', 'Consejería al 100 %', 4, 4, 'consejeria', 4, false, 0, 'Constancia del Jefe de Departamento.'),
    criterion('patrocinio', 8, 'Asesoría de tesis', 'Patrocinio de tesis sustentada', 1, 5, 'tesis', 5),
    criterion('jurado', 8, 'Asesoría de tesis', 'Jurado de tesis', .2, 5, 'tesis', 5),
    ...[2, 4, 6, 8].map((unit, i) => criterion(`encuesta-${i}`, 9, 'Encuesta de alumnos', ['Encuesta 55–65', 'Encuesta 66–75', 'Encuesta 76–85', 'Encuesta 86–100'][i], unit, 8, 'encuesta', 8, true, 0, 'Seleccionar un intervalo acreditado. Valores entre intervalos requieren valoración institucional.')),
    criterion('social', 10, 'Responsabilidad social', 'Actividad de responsabilidad social', 1, 6),
  ] }],
  processes: [{ id: 'P-2026', code: '2026-II', faculty: 'Ingeniería Industrial', type: 'Ratificación', start: '2026-09-01', end: '2026-10-30', resolution: 'Resolución de convocatoria 2026-II', tableId: 'T-2016', status: 'Abierta' }],
  activity: [],
}
export function isAdministration(value: unknown): value is Administration {
  if (!value || typeof value !== 'object') return false
  const v = value as Administration
  return v.version === 1 && Array.isArray(v.users) && v.users.length > 0 && v.users.every(u => !!u && typeof u.id === 'string' && typeof u.name === 'string' && typeof u.email === 'string' && typeof u.active === 'boolean' && Array.isArray(u.roles) && u.roles.every(r => ['Docente', 'Comisión de Evaluación', 'Administrador'].includes(r))) && Array.isArray(v.tables) && v.tables.length > 0 && v.tables.every(t => !!t && typeof t.id === 'string' && typeof t.name === 'string' && typeof t.from === 'string' && typeof t.to === 'string' && ['Borrador', 'Vigente'].includes(t.status) && Array.isArray(t.maxima) && t.maxima.length === 11 && t.maxima.every(n => Number.isFinite(n) && n > 0) && Array.isArray(t.criteria) && t.criteria.every(c => !!c && typeof c.id === 'string' && typeof c.name === 'string' && typeof c.subitem === 'string' && typeof c.restriction === 'string' && typeof c.group === 'string' && Number.isInteger(c.rubric) && c.rubric >= 0 && c.rubric < 11 && [c.unit, c.cap, c.bonus, c.groupCap].every(Number.isFinite))) && Array.isArray(v.processes) && v.processes.every(p => !!p && typeof p.id === 'string' && typeof p.code === 'string' && typeof p.faculty === 'string' && typeof p.start === 'string' && typeof p.end === 'string' && ['Abierta', 'En evaluación', 'Cerrada'].includes(p.status)) && Array.isArray(v.activity) && v.activity.every(a => !!a && typeof a.actor === 'string' && typeof a.at === 'string' && typeof a.operation === 'string' && typeof a.object === 'string')
}
export function audit(state: Administration, actor: string, operation: string, object: string, reference?: { actorId?: string; objectId?: string; objectType?: string }): Administration {
  return { ...state, activity: [...state.activity, { id: crypto.randomUUID(), at: new Date().toISOString(), actor, operation, object, ...reference }] }
}
export function tableIssues(table: TableVersion): string[] {
  const issues: string[] = []
  if (!table.name.trim() || !table.from || !table.to || table.from > table.to) issues.push('Revisa el nombre y las fechas de vigencia.')
  if (table.maxima.length !== 11 || totalScore(table.maxima) !== 100 || table.minimum !== 55) issues.push('La tabla debe conservar once rubros, máximo total 100 y mínimo 55.')
  if (table.status === 'Vigente' && table.maxima.some((max, i) => max !== rubric[i]?.[1])) issues.push('Los máximos de una tabla publicada deben respetar la distribución vigente del reglamento.')
  if (table.criteria.some(c => !c.name.trim() || !c.subitem.trim() || !c.group.trim() || !Number.isFinite(c.unit) || c.unit < 0 || !Number.isFinite(c.bonus) || c.bonus < 0 || c.cap < 0 || c.cap > table.maxima[c.rubric] || c.groupCap <= 0 || c.groupCap > table.maxima[c.rubric] || !Number.isFinite(c.cap) || !Number.isFinite(c.groupCap))) issues.push('Los criterios deben tener nombre, subítem, grupo y puntajes dentro de su rubro.')
  if (table.criteria.some(c => table.criteria.some(other => c.id !== other.id && c.rubric === other.rubric && c.group === other.group && (c.groupCap !== other.groupCap || c.exclusive !== other.exclusive)))) issues.push('Los criterios de un mismo grupo deben compartir tope y exclusión.')
  return issues
}
export function processIssues(process: Process, state: Administration): string[] {
  const issues: string[] = []
  if (!process.code.trim() || !process.faculty.trim() || !process.resolution.trim() || !process.start || !process.end || process.start > process.end) issues.push('Completa código, facultad, resolución y un período válido.')
  if (state.processes.some(p => p.id !== process.id && p.code.toLowerCase() === process.code.trim().toLowerCase() && p.faculty === process.faculty)) issues.push('Ya existe esa convocatoria para la facultad.')
  const table = state.tables.find(t => t.id === process.tableId)
  if (!table || table.status !== 'Vigente' || table.from > process.start || table.to < process.end) issues.push('Selecciona una tabla vigente que cubra todo el período.')
  return issues
}
export function canAccess(view: string, role: Role, state?: Administration) {
  if (state?.roleDefinitions && state.permissions) {
    const definition = state.roleDefinitions.find(item => item.id === role)
    return !!definition && state.permissions.some(permission => permission.view === view && definition.permissionIds.includes(permission.id))
  }
  if (['inicio', 'componentes'].includes(view)) return true
  if (role === 'Administrador') return ['usuarios', 'tabla', 'procesos', 'actividad'].includes(view)
  if (role === 'Docente') return ['registro', 'presentacion', 'estado', 'subsanacion', 'resultados', 'consulta-resultados'].includes(view)
  return ['consulta', 'documentos', 'calificacion', 'recomendaciones', 'informes', 'actividad'].includes(view)
}
