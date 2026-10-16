import { rubric, teachers } from '../evaluation/model.ts'
import { childItems, getRecordItem, recordItems } from '../records/items.ts'
import { canAccess, isAdministration, processIssues, tableIssues } from './model.ts'
import type { Administration, Criterion, Permission, Role, RoleDefinition } from './model.ts'

const roles: Role[] = ['Docente', 'Comisión de Evaluación', 'Administrador']
const views = ['inicio', 'componentes', 'registro', 'presentacion', 'estado', 'subsanacion', 'resultados', 'consulta-resultados', 'usuarios', 'tabla', 'procesos', 'actividad', 'consulta', 'documentos', 'calificacion', 'recomendaciones', 'informes']
const legacyItems: Record<string, string> = { titulo: 'titulo-profesional', maestria: 'maestria', doctor: 'doctorado', panel: 'eventos-academicos', ponente: 'eventos-academicos', semestres: 'semestres-posgrado', tesina: 'tesis-tesina', organizador: 'organizacion-eventos', modulo: 'modulo', libro: 'libro', consejeria: 'consejeria', patrocinio: 'patrocinio-tesis', jurado: 'jurado-tesis', social: 'responsabilidad-social' }
export function criterionItem(criterion: Criterion) {
  if (criterion.itemId) return getRecordItem(criterion.itemId)
  const id = legacyItems[criterion.id] ?? (criterion.id.startsWith('cap-') ? 'capacitaciones' : criterion.id.startsWith('investigacion-') ? 'investigacion' : criterion.id.startsWith('cargo-') ? 'cargos' : criterion.id.startsWith('idioma-') ? 'idioma' : criterion.id.startsWith('encuesta-') ? 'encuesta' : undefined)
  return getRecordItem(id) ?? recordItems.find(item => item.rubric === criterion.rubric && (item.name === criterion.subitem || item.name === criterion.name))
}
export function normalizeAdministration(state: Administration): Administration {
  const permissions: Permission[] = state.permissions ?? views.map(view => ({ id: `perm-${view}`, view }))
  const roleDefinitions: RoleDefinition[] = state.roleDefinitions ?? roles.map(role => ({ id: role, permissionIds: views.filter(view => canAccess(view, role)).map(view => `perm-${view}`) }))
  const tables = state.tables.map(table => ({ ...table,
    rubrics: rubric.map(([name], index) => ({ id: `RUBRO-${table.id}-${index + 1}`, tableId: table.id, index, name, maximum: table.maxima[index] })),
    criteria: table.criteria.map(criterion => ({ ...criterion, tableId: table.id, rubricId: `RUBRO-${table.id}-${criterion.rubric + 1}`, ...(criterionItem(criterion) ? { itemId: criterionItem(criterion)!.id } : {}) })),
  }))
  const commissions = [...(state.commissions ?? [])]
  for (const process of state.processes) for (const department of new Set(teachers.filter(teacher => teacher.faculty === process.faculty).map(teacher => teacher.department))) {
    if (!commissions.some(commission => commission.processId === process.id && commission.department === department)) commissions.push({
      id: `COM-${process.id}-${department}`, processId: process.id, department,
      teacherIds: teachers.filter(teacher => teacher.faculty === process.faculty && teacher.department === department).map(teacher => teacher.id),
    })
  }
  const members = (state.members ?? []).map(member => {
    const user = state.users.find(user => user.id === member.userId), commission = commissions.find(commission => commission.id === member.commissionId)
    return member.userId ? { ...member, active: member.active && !!user && user.roles.includes('Comisión de Evaluación') && user.department === commission?.department } : member
  })
  for (const user of state.users.filter(user => user.active && user.roles.includes('Comisión de Evaluación'))) for (const commission of commissions.filter(commission => commission.department === user.department)) {
    if (!members.some(member => member.userId === user.id && member.commissionId === commission.id)) members.push({ id: `MIEMBRO-${user.id}-${commission.id}`, userId: user.id, teacherId: user.teacherId, commissionId: commission.id, active: true })
  }
  return { ...state, tables, permissions, roleDefinitions, commissions, members }
}
export function administrationChanges(current: Administration, next: Administration, actorId: string): Administration {
  const actor = current.users.find(user => user.id === actorId)
  if (!actor?.active || !actor.roles.includes('Administrador')) throw new Error('No tienes permiso para administrar estos datos.')
  if (!isAdministration(next)) throw new Error('Los datos administrativos no son válidos.')
  const emails = next.users.map(user => user.email.trim().toLowerCase())
  if (new Set(emails).size !== emails.length || next.users.some(user => !user.name.trim() || !/^[^\s@]+@unp\.edu\.pe$/.test(user.email) || !user.roles.length || user.roles.includes('Docente') && !teachers.some(teacher => teacher.id === user.teacherId))) throw new Error('Revisa las cuentas, sus roles y los docentes vinculados.')
  const linkedTeachers = next.users.flatMap(user => user.teacherId ? [user.teacherId] : [])
  if (new Set(linkedTeachers).size !== linkedTeachers.length) throw new Error('Un docente no puede tener dos cuentas vinculadas.')
  for (const old of current.tables) {
    const table = next.tables.find(table => table.id === old.id)
    if (!table || ((old.status === 'Vigente' || current.processes.some(process => process.tableId === old.id)) && JSON.stringify(table) !== JSON.stringify(old))) throw new Error('Una tabla vigente o vinculada no puede modificarse. Crea una nueva versión.')
  }
  for (const table of next.tables.filter(table => !current.tables.some(old => old.id === table.id && JSON.stringify(old) === JSON.stringify(table)))) {
    const issues = tableIssues(table).filter(issue => table.status === 'Vigente' || !issue.startsWith('La tabla debe'))
    if (issues.length) throw new Error(issues.join(' '))
    if (table.criteria.some(criterion => { const item = criterionItem(criterion); return !item || item.rubric !== criterion.rubric || childItems(item.id).length > 0 })) throw new Error('El Subítem de cada criterio debe identificar un ítem final del catálogo de su rubro.')
  }
  for (const process of next.processes) {
    const old = current.processes.find(item => item.id === process.id)
    if (old && JSON.stringify({ ...process, status: old.status }) !== JSON.stringify(old)) throw new Error('Solo se puede cambiar el estado de una convocatoria existente.')
    if (!old && processIssues(process, next).length) throw new Error(processIssues(process, next).join(' '))
  }
  if (current.processes.some(old => !next.processes.some(process => process.id === old.id))) throw new Error('No se pueden eliminar convocatorias con antecedentes.')
  const self = next.users.find(user => user.id === actorId)
  if (!self?.active || !self.roles.includes('Administrador')) throw new Error('No puedes retirar tu propio acceso de administración.')
  const normalized = normalizeAdministration(next)
  if (!validAdministrationRelations(normalized)) throw new Error('Hay referencias inválidas entre roles, permisos, comisiones y miembros.')
  return normalized
}

export function validAdministrationRelations(state: Administration) {
  const permissionIds = new Set((state.permissions ?? []).map(permission => permission.id))
  if (state.permissions && permissionIds.size !== state.permissions.length) return false
  if (state.roleDefinitions?.some(role => !roles.includes(role.id) || !Array.isArray(role.permissionIds) || role.permissionIds.some(id => !permissionIds.has(id)))) return false
  if (state.commissions?.some(commission => !state.processes.some(process => process.id === commission.processId) || commission.teacherIds.some(id => !teachers.some(teacher => teacher.id === id && teacher.faculty === state.processes.find(process => process.id === commission.processId)?.faculty)))) return false
  if (state.members?.some(member => !state.commissions?.some(commission => commission.id === member.commissionId) || member.userId && !state.users.some(user => user.id === member.userId))) return false
  return true
}
