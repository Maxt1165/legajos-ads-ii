import type { Teacher, Workspace } from './model'

export type EvaluationProps = {
  teacher: Teacher
  workspace: Workspace
  commit: (update: (current: Workspace) => Workspace) => void
}
