import type { Teacher, Workspace } from './model'

export type EvaluationProps = {
  teacher: Teacher
  workspace: Workspace
  readOnly?: boolean
  commit: (update: (current: Workspace) => Workspace) => void
}
