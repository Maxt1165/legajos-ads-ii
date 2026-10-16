import type { Attachment, Merit, Records } from './model.ts'

export type DocumentRecord = { id: string; meritId: string; teacherId: string }
export type DocumentVersion = Attachment & { documentId: string; attachmentId: string }
export type DocumentStore = { documents: DocumentRecord[]; versions: DocumentVersion[] }
export const documentVersionId = (documentId: string, attachmentId: string) => `VER-${documentId}-${attachmentId}`
export const evaluationIdFor = (postulationId: string) => `EVAL-${postulationId}`

/** Conserva versiones inmutables, incluidas las que ya no están en el legajo editable. */
export function synchronizeDocumentStore(records: Record<string, Records>, previous?: DocumentStore) {
  const documents = new Map((previous?.documents ?? []).map(document => [document.id, document]))
  const versions = new Map((previous?.versions ?? []).map(version => [version.id, version]))
  function register(teacherId: string, meritId: string, files: Attachment[]): Attachment[] {
    if (!files.length) return files
    const document = documents.get(meritId)
    if (document && document.teacherId !== teacherId) throw new Error('El documento pertenece a otro docente.')
    documents.set(meritId, document ?? { id: meritId, meritId, teacherId })
    return files.map(file => {
      const id = documentVersionId(meritId, file.id)
      const existing = versions.get(id)
      if (existing) {
        if (existing.content !== file.content || existing.name !== file.name || existing.date !== file.date) {
          throw new Error('Una versión guardada no se puede sobrescribir. Adjunta un archivo nuevo.')
        }
        return { ...file, version: existing.version }
      }
      const last = Math.max(0, ...[...versions.values()].filter(version => version.documentId === meritId).map(version => version.version))
      const version = Math.max(last + 1, file.version)
      versions.set(id, { ...file, id, attachmentId: file.id, documentId: meritId, version })
      return { ...file, version }
    })
  }
  const normalized = Object.fromEntries(Object.entries(records).map(([teacherId, record]) => {
    const normalizeMerits = (merits: Merit[]) => merits.map(merit => ({ ...merit, files: register(teacherId, merit.id, merit.files) }))
    // Registrar primero la presentación conserva la numeración de sus versiones anteriores.
    const presentedMerits = record.presented ? normalizeMerits(record.presentedMerits ?? record.merits) : record.presentedMerits
    const merits = normalizeMerits(record.merits)
    const observations = record.observations.map(observation => ({ ...observation,
      files: observation.evidenceId ? register(teacherId, observation.evidenceId, observation.files) : observation.files,
    }))
    const next = { ...record, merits, observations, ...(presentedMerits ? { presentedMerits } : {}) }
    if (record.presented && record.processId && !record.postulation) {
      next.postulation = {
        id: `POST-${teacherId}-${record.processId}-${record.presented}`,
        teacherId, processId: record.processId, presentedAt: record.presented,
        versionIds: (presentedMerits ?? []).flatMap(merit => merit.files.length ? [documentVersionId(merit.id, merit.files.at(-1)!.id)] : []),
      }
    }
    return [teacherId, next]
  }))
  return { records: normalized, store: { documents: [...documents.values()], versions: [...versions.values()] } }
}

export function isDocumentStore(value: unknown): value is DocumentStore {
  if (!value || typeof value !== 'object') return false
  const store = value as DocumentStore
  if (!Array.isArray(store.documents) || !Array.isArray(store.versions)) return false
  const docs = new Set<string>(), ids = new Set<string>(), numbers = new Set<string>()
  for (const doc of store.documents) {
    if (!doc || typeof doc.id !== 'string' || typeof doc.meritId !== 'string' || typeof doc.teacherId !== 'string' || docs.has(doc.id)) return false
    docs.add(doc.id)
  }
  for (const version of store.versions) {
    if (!version || typeof version.id !== 'string' || typeof version.attachmentId !== 'string' || !docs.has(version.documentId) ||
      version.id !== documentVersionId(version.documentId, version.attachmentId) || ids.has(version.id) ||
      !Number.isInteger(version.version) || version.version < 1 || numbers.has(`${version.documentId}:${version.version}`) ||
      typeof version.name !== 'string' || typeof version.content !== 'string' || !Number.isFinite(Date.parse(version.date))) return false
    ids.add(version.id); numbers.add(`${version.documentId}:${version.version}`)
  }
  return true
}
