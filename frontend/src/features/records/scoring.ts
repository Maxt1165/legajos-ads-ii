import type { TableVersion } from '../admin/model.ts'
import { totalScore } from '../evaluation/model.ts'

export type MeritGrade = { meritId: string; criterionId: string; quantity: number; bonus: boolean; scope: string; id?: string; evaluationId?: string; tableId?: string; itemId?: string; versionId?: string; calculatedPoints?: number; conditionsConfirmed?: boolean }
function multiply(a: number, b: number) {
  const decimal = (value: number) => {
    const [coefficient, exponent = '0'] = value.toString().split('e')
    const [whole, fraction = ''] = coefficient.split('.')
    return { units: BigInt(whole + fraction), places: fraction.length - Number(exponent) }
  }
  const x = decimal(a), y = decimal(b)
  const value = Number(`${x.units * y.units}e${-(x.places + y.places)}`)
  if (!Number.isFinite(value)) throw new Error('La cantidad produce un puntaje fuera de rango.')
  return value
}
/** Las condiciones de pertinencia las confirma la comisión antes del cálculo. */
export function calculateMerits(table: TableVersion, items: MeritGrade[]) {
  const byCriterion = new Map<string, { points: number[]; criterion: TableVersion['criteria'][number]; scope: string }>()
  const ids = new Set<string>()
  for (const item of items) {
    const criterion = table.criteria.find(c => c.id === item.criterionId)
    if (!criterion || !Number.isFinite(item.quantity) || item.quantity < 0 || ids.has(item.meritId)) throw new Error('Revisa los criterios, las cantidades y los méritos duplicados.')
    if (criterion.rubric === 7 && !item.scope.trim()) throw new Error('Indica el idioma para aplicar su tope individual.')
    if (criterion.exclusive && item.quantity !== 1) throw new Error('Los criterios excluyentes representan un único grado, nivel o tramo: la cantidad debe ser 1.')
    ids.add(item.meritId)
    const scope = criterion.rubric === 7 ? item.scope.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase() : ''
    const key = `${criterion.id}:${scope}`
    const row = byCriterion.get(key) ?? { points: [], criterion, scope }
    row.points.push(multiply(item.quantity, totalScore([criterion.unit, item.bonus ? criterion.bonus : 0])))
    byCriterion.set(key, row)
  }
  const groups = new Map<string, { points: number[]; max: number; exclusive: boolean; rubric: number }>()
  for (const { points, criterion, scope } of byCriterion.values()) {
    const key = `${criterion.rubric}:${criterion.group}:${scope}`
    const group = groups.get(key) ?? { points: [], max: criterion.groupCap, exclusive: criterion.exclusive, rubric: criterion.rubric }
    group.points.push(Math.min(criterion.cap, criterion.exclusive ? Math.max(...points) : totalScore(points)))
    groups.set(key, group)
  }
  const values = table.maxima.map(() => [] as number[])
  for (const group of groups.values()) values[group.rubric].push(Math.min(group.max, group.exclusive ? Math.max(...group.points) : totalScore(group.points)))
  return values.map((points, i) => Math.min(table.maxima[i], totalScore(points)))
}
