import type { Workspace } from '../../src/features/evaluation/model.ts'
import { teachers, evidence } from './evaluation.ts'
export const initialWorkspace: Workspace = {
  version: 1,
  documents: evidence,
  validations: evidence
    .filter(
      (item) =>
        teachers.find((teacher) => teacher.id === item.teacherId)?.complete,
    )
    .map((item) => ({
      id: item.id === 'D-001-01' ? 'VAL-MUESTRA-01' : `VAL-MUESTRA-${item.id}`,
      evidenceId: item.id,
      verdict: 'aprobado' as const,
      justification:
        'Documentación revisada antes del cierre de la evaluación.',
      createdAt: '2026-10-14T15:30:00-05:00',
    })),
  recommendations: [],
  reports: [],
}

