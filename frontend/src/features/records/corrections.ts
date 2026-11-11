import { documentVersionId, evaluationIdFor } from './documents.ts'
import type { CorrectionDetail, CorrectionSubmission, Observation, Records } from './model.ts'
import { canSendCorrections, todayInLima } from './model.ts'

/** ObservacionDocumental agrupa DetalleObservacion; el historial anterior se conserva. */
export function groupDocumentObservations(record: Records): Records {
  if (!record.postulation || !record.observations.length) return record
  const evaluationId = evaluationIdFor(record.postulation.id), id = `OBS-${evaluationId}`
  const old = record.documentObservations?.find(group => group.id === id)
  const group = { id, evaluationId, registeredAt: old?.registeredAt ?? record.observations.map(detail => detail.registered).sort()[0], detailIds: record.observations.map(detail => detail.id) }
  const correctionDetails: CorrectionDetail[] = [...(record.correctionDetails ?? [])]
  const correctionSubmissions: CorrectionSubmission[] = [...(record.correctionSubmissions ?? [])]
  for (const submittedAt of new Set(record.observations.flatMap(detail => detail.sent ? [detail.sent] : []))) {
    const submissionId = `SUB-${evaluationId}-${submittedAt}`
    if (correctionSubmissions.some(submission => submission.id === submissionId)) continue
    const details = record.observations.filter(detail => detail.sent === submittedAt).map(detail => ({
      id: `RESP-${submissionId}-${detail.id}`, submissionId, observationDetailId: detail.id, response: detail.correction,
      ...(detail.evidenceId && detail.files.length ? { versionId: documentVersionId(detail.evidenceId, detail.files.at(-1)!.id) } : {}),
    }))
    correctionDetails.push(...details)
    correctionSubmissions.push({ id: submissionId, evaluationId, submittedAt, detailIds: details.map(detail => detail.id) })
  }
  return { ...record, documentObservations: [...(record.documentObservations ?? []).filter(group => group.id !== id), group], correctionSubmissions, correctionDetails }
}

export function saveCorrectionDrafts(record: Records, details: Observation[], today = todayInLima()): Records {
  const observations = record.observations.map(detail => {
    const draft = details.find(draft => draft.id === detail.id)
    if (!draft || draft.correction === detail.correction && JSON.stringify(draft.files) === JSON.stringify(detail.files)) return detail
    if (detail.sent || detail.resolved || detail.superseded || !detail.deadline || detail.deadline < today) throw new Error('La observación ya no admite correcciones o su plazo ha vencido.')
    return { ...detail, correction: draft.correction, files: draft.files }
  })
  return { ...record, observations }
}

export function submitCorrections(record: Records, now = new Date()): Records {
  const today = now.toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
  if (!record.postulation || !canSendCorrections(record, today, false)) throw new Error('Guarda una respuesta para cada observación pendiente y comprueba su plazo.')
  const submittedAt = now.toISOString()
  return groupDocumentObservations({ ...record, correctionSent: submittedAt, observations: record.observations.map(detail => !detail.sent && !detail.resolved && !detail.superseded ? { ...detail, sent: submittedAt } : detail) })
}
