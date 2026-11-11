import type { Teacher } from '../evaluation/model'
import type { Account, Administration } from './model'
export type AdminProps = { state: Administration; save: (next: Administration) => void; actor: Account; teachers: Teacher[] }
