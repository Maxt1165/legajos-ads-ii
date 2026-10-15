import type { Verdict } from './model'

export const verdictTone = (verdict?: Verdict) =>
  verdict === 'aprobado'
    ? 'success'
    : verdict === 'rechazado'
      ? 'danger'
      : 'warning'
