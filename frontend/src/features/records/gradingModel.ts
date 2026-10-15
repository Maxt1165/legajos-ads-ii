import { rubric } from '../evaluation/model'
import { useLocalState } from './model'

type Adjustment = { id: string; teacherId: string; rubric: number; before: number; after: number; reason: string; date: string }
type Exam = { date: string; values: number[]; observations: string }
type Gradebook = { scores: Record<string, number[]>; history: Adjustment[]; exams: Record<string, Exam> }
const initial: Gradebook = { scores: {}, history: [], exams: {} }
const isGradebook = (value: unknown): value is Gradebook => {
  if (!value || typeof value !== 'object') return false
  const v = value as Gradebook
  return !!v.scores && Object.values(v.scores).every(scores => Array.isArray(scores) && scores.length === 11 && scores.every((s, i) => Number.isFinite(s) && s >= 0 && s <= rubric[i][1])) && Array.isArray(v.history) && !!v.exams && Object.values(v.exams).every(exam => typeof exam.date === 'string' && Array.isArray(exam.values) && exam.values.every(n => Number.isFinite(n) && n >= 0))
}

export const useGradebook = () => useLocalState('legajos-calificacion-v1', initial, isGradebook)
