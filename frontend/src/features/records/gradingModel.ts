import { rubric } from '../evaluation/model.ts'
import type { MeritGrade } from './scoring.ts'

type Adjustment = { id: string; teacherId: string; rubric: number; before: number; after: number; reason: string; date: string; evaluationId?: string; rubricId?: string; tableId?: string }
type Exam = { date: string; values: number[]; observations: string }
export type Gradebook = { scores: Record<string, number[]>; history: Adjustment[]; exams: Record<string, Exam>; items?: Record<string, MeritGrade[]>; rubricScores?: Record<string, { id: string; evaluationId: string; rubricId: string; calculated: number; assigned: number }[]> }
export const isGradebook = (value: unknown): value is Gradebook => {
  if (!value || typeof value !== 'object') return false
  const v = value as Gradebook
  try {
    return !!v.scores && Object.values(v.scores).every(scores => Array.isArray(scores) && scores.length === 11 && scores.every((s, i) => Number.isFinite(s) && s >= 0 && s <= rubric[i][1])) &&
      Array.isArray(v.history) && v.history.every(h => !!h && typeof h.id === 'string' && typeof h.teacherId === 'string' && typeof h.reason === 'string' && Number.isInteger(h.rubric) && h.rubric >= 0 && h.rubric < 11 && [h.before, h.after].every(n => Number.isFinite(n) && n >= 0 && n <= rubric[h.rubric][1]) && Number.isFinite(Date.parse(h.date))) &&
      !!v.exams && Object.entries(v.exams).every(([key, exam]) => {
        const limits = key.endsWith('-clase') ? [1, 3, 3, 1] : [2]
        return !!exam && Number.isFinite(Date.parse(exam.date)) && typeof exam.observations === 'string' && Array.isArray(exam.values) && exam.values.length === limits.length && exam.values.every((n, i) => Number.isFinite(n) && n >= 0 && n <= limits[i])
      }) &&
      (v.items === undefined || (!!v.items && Object.values(v.items).every(items => Array.isArray(items) && items.every(item => !!item && typeof item.meritId === 'string' && typeof item.criterionId === 'string' && typeof item.bonus === 'boolean' && typeof item.scope === 'string' && Number.isFinite(item.quantity) && item.quantity > 0))))
  } catch { return false }
}
