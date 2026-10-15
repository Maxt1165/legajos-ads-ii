import { allEvidence, latestValidation } from '../evaluation/model.ts'
import type { Evidence, Workspace } from '../evaluation/model.ts'
import type { Records } from './model.ts'

/** Repositorio mock compartido. Solo se publican archivos presentados o subsanaciones enviadas. */
export function publishDocuments(workspace: Workspace, records: Records, teacherId = 'D-001'): Workspace {
  if (!records.presented) return workspace
  const documents = [...(workspace.documents ?? [])]
  for (const merit of records.merits) {
    for (const file of merit.files) {
      const id = `DOC-${teacherId}-${merit.id}-${file.id}`
      if (documents.some(item => item.id === id)) continue
      documents.push({ id, teacherId, title: file.name, rubricIndex: merit.rubric, issuer: merit.institution,
        issued: merit.date, description: merit.subitem, detail: merit.description, source: 'upload',
        file: { ...file, version: 1 }, previousFiles: [] })
    }
  }
  for (const observation of records.observations) {
    if (!observation.sent || !observation.evidenceId || !observation.files.length) continue
    const index = documents.findIndex(item => item.id === observation.evidenceId && item.teacherId === teacherId)
    if (index < 0) continue
    const document = documents[index]
    const correction = observation.files.at(-1)!
    if (document.file?.id === correction.id || document.previousFiles?.some(file => file.id === correction.id)) continue
    // Una respuesta antigua nunca reemplaza una revisión posterior del mismo documento.
    if (document.file?.id !== observation.versionId) continue
    documents[index] = { ...document, title: correction.name, correction: observation.correction,
      file: { ...correction, version: (document.file?.version ?? 1) + 1 },
      previousFiles: [...(document.previousFiles ?? []), ...(document.file ? [document.file] : [])] }
  }
  return { ...workspace, documents }
}

/** La vista docente refleja la última decisión sin perder borradores ni respuestas anteriores. */
export function observationsForRecords(records: Records, workspace: Workspace, teacherId = 'D-001'): Records {
  const documents = allEvidence(workspace).filter(item => item.teacherId === teacherId)
  const observations = records.observations.map(observation => {
    const original = workspace.validations.find(item => item.id === observation.id)
    const evidenceId = observation.evidenceId ?? original?.evidenceId
    if (!evidenceId) return observation
    const latest = latestValidation(workspace, evidenceId)
    const resolved = latest?.verdict === 'aprobado'
    const superseded = !!latest && latest.id !== observation.id && !resolved
    return { ...observation, evidenceId, resolved, superseded }
  })
  for (const document of documents) {
    const validation = latestValidation(workspace, document.id)
    if (!validation || validation.verdict !== 'observado' || observations.some(o => o.id === validation.id)) continue
    observations.push({ id: validation.id, evidenceId: document.id, versionId: document.file?.id,
      title: document.title, detail: validation.justification, rubric: document.rubricIndex,
      registered: validation.createdAt.slice(0, 10), deadline: validation.deadline ?? '', correction: '', files: [] })
  }
  return { ...records, observations }
}

export function documentFiles(document: Evidence) {
  return document.file ? [document.file] : []
}
