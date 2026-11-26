import type { Resource, Row } from '../../api/resources.ts'

export type OrgSelection = { facultad: string; departamento: string }
export type RubricSelection = { rubro: string; subrubro: string; item: string }

export const emptyOrgSelection: OrgSelection = { facultad: '', departamento: '' }
export const emptyRubricSelection: RubricSelection = { rubro: '', subrubro: '', item: '' }

const idOf = (value: unknown) => value == null ? '' : String(value)

export function departmentsOfFaculty(departamentos: Row[], facultad: string): Row[] {
  return facultad ? departamentos.filter(d => idOf(d.id_facultad) === facultad) : departamentos
}

export function subrubrosOfRubro(subrubros: Row[], rubro: string): Row[] {
  return rubro ? subrubros.filter(s => idOf(s.id_rubro) === rubro) : subrubros
}

export function itemsOfSubrubro(items: Row[], subrubro: string): Row[] {
  return subrubro ? items.filter(i => idOf(i.id_sub_rubro) === subrubro) : items
}

export function matchesOrg(selection: OrgSelection, scope: OrgSelection): boolean {
  if (selection.departamento) return idOf(selection.departamento) === idOf(scope.departamento)
  if (selection.facultad) return idOf(selection.facultad) === idOf(scope.facultad)
  return true
}

export function matchesRubric(selection: RubricSelection, scope: RubricSelection): boolean {
  if (selection.item) return idOf(selection.item) === idOf(scope.item)
  if (selection.subrubro) return idOf(selection.subrubro) === idOf(scope.subrubro)
  if (selection.rubro) return idOf(selection.rubro) === idOf(scope.rubro)
  return true
}

type ScopeChoices = Partial<Record<Resource, Row[]>>

export function orgScope(resource: Resource, row: Row, choices: ScopeChoices): OrgSelection {
  if (resource === 'docentes') {
    const dept = choices.departamentos?.find(d => d.id === row.id_departamento)
    return { facultad: idOf(dept?.id_facultad), departamento: idOf(dept?.id) }
  }
  if (resource === 'departamentos') return { facultad: idOf(row.id_facultad), departamento: idOf(row.id) }
  if (resource === 'comisiones') {
    const dept = choices.departamentos?.find(d => d.id === row.id_departamento)
    const conv = choices.convocatorias?.find(c => c.id === row.id_convocatoria)
    return { facultad: idOf(dept?.id_facultad ?? conv?.id_facultad), departamento: idOf(dept?.id) }
  }
  return emptyOrgSelection
}

export function rubricScope(resource: Resource, row: Row, choices: ScopeChoices): RubricSelection {
  if (resource === 'subrubros') return { rubro: idOf(row.id_rubro), subrubro: idOf(row.id), item: '' }
  if (resource === 'items') {
    const sub = choices.subrubros?.find(s => s.id === row.id_sub_rubro)
    return { rubro: idOf(sub?.id_rubro), subrubro: idOf(sub?.id), item: idOf(row.id) }
  }
  return emptyRubricSelection
}
