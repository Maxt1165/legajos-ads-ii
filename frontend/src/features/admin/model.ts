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
export const createEmptyAdministration = (): Administration => ({
  version: 1, users: [], tables: [], processes: [], activity: [], commissions: [], members: [],
})
export function isAdministration(value: unknown): value is Administration {
  if (!value || typeof value !== 'object') return false
  const v = value as Administration
  return v.version === 1 && Array.isArray(v.users) && v.users.every(u => !!u && typeof u.id === 'string' && typeof u.name === 'string' && typeof u.email === 'string' && typeof u.active === 'boolean' && Array.isArray(u.roles) && u.roles.every(r => ['Docente', 'Comisión de Evaluación', 'Administrador'].includes(r))) && Array.isArray(v.tables) && v.tables.every(t => !!t && typeof t.id === 'string' && typeof t.name === 'string' && typeof t.from === 'string' && typeof t.to === 'string' && ['Borrador', 'Vigente'].includes(t.status) && Array.isArray(t.maxima) && t.maxima.length === 11 && t.maxima.every(n => Number.isFinite(n) && n > 0) && Array.isArray(t.criteria) && t.criteria.every(c => !!c && typeof c.id === 'string' && typeof c.name === 'string' && typeof c.subitem === 'string' && typeof c.restriction === 'string' && typeof c.group === 'string' && Number.isInteger(c.rubric) && c.rubric >= 0 && c.rubric < 11 && [c.unit, c.cap, c.bonus, c.groupCap].every(Number.isFinite))) && Array.isArray(v.processes) && v.processes.every(p => !!p && typeof p.id === 'string' && typeof p.code === 'string' && typeof p.faculty === 'string' && typeof p.start === 'string' && typeof p.end === 'string' && ['Abierta', 'En evaluación', 'Cerrada'].includes(p.status)) && Array.isArray(v.activity) && v.activity.every(a => !!a && typeof a.actor === 'string' && typeof a.at === 'string' && typeof a.operation === 'string' && typeof a.object === 'string')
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
  if (role === 'Administrador') return ['usuarios', 'docentes', 'tabla', 'procesos', 'informes', 'actividad'].includes(view)
  if (role === 'Docente') return ['registro', 'presentacion', 'estado', 'subsanacion', 'resultados', 'consulta-resultados'].includes(view)
  return ['consulta', 'documentos', 'calificacion', 'recomendaciones', 'informes', 'actividad'].includes(view)
}
