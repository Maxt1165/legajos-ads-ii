import { rubric } from '../evaluation/model.ts'
import type { Process } from '../admin/model.ts'
import { childItems, getRecordItem, isMeritItem, recordItems, resolveMeritItem } from './items.ts'
import { documentVersionId } from './documents.ts'

export type RecordView = 'registro' | 'presentacion' | 'estado' | 'subsanacion' | 'consulta' | 'calificacion'
export type Attachment = { id: string; name: string; content: string; version: number; date: string }
export type Merit = { id: string; rubric: number; itemId?: string; subitem: string; description: string; date: string; institution: string; quantity: string; files: Attachment[] }
export type Observation = { id: string; evidenceId?: string; evidenceVersion?: number; versionId?: string; superseded?: boolean; title: string; detail: string; rubric: number; registered: string; deadline: string; correction: string; files: Attachment[]; sent?: string; resolved?: boolean }
export type Postulation = { id: string; teacherId: string; processId: string; presentedAt: string; versionIds: string[] }
export type DocumentObservation = { id: string; evaluationId: string; registeredAt: string; detailIds: string[] }
export type CorrectionSubmission = { id: string; evaluationId: string; submittedAt: string; detailIds: string[] }
export type CorrectionDetail = { id: string; submissionId: string; observationDetailId: string; response: string; versionId?: string }
export type Records = { merits: Merit[]; draftMerits?: Merit[]; presentedMerits?: Merit[]; postulation?: Postulation; processId?: string; presented?: string; observations: Observation[]; correctionSent?: string; documentObservations?: DocumentObservation[]; correctionSubmissions?: CorrectionSubmission[]; correctionDetails?: CorrectionDetail[] }
export const initialRecords: Records = { merits: [], observations: [] }
export const subitems = rubric.map((_, index) => recordItems.filter(item => item.rubric === index && !childItems(item.id).length).map(item => item.name))
export const todayInLima = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
export function recordEditingAccess(processes: Process[], faculty: string, today = todayInLima()) {
  const active = processes.filter(process => process.faculty === faculty && process.status !== 'Cerrada')
  if (!active.length) return { allowed: true, reason: 'Sin convocatoria activa: puedes actualizar tu legajo.' }
  const current = active.filter(process => process.start <= today && today <= process.end)
    .sort((a, b) => b.start.localeCompare(a.start))[0]
  if (current) return { allowed: true, reason: `Edición disponible hasta el ${current.end} · convocatoria ${current.code}.` }
  return { allowed: false, reason: 'La edición ordinaria está fuera del plazo de las convocatorias activas de tu facultad.' }
}
export function migrateMeritItem(merit: Merit): Merit {
  const item = resolveMeritItem(merit)
  return merit.itemId === undefined && item ? { ...merit, itemId: item.id } : merit
}
/** Punto común de validación para crear, editar o eliminar méritos. */
export function applyMeritChanges(records: Records, merits: Merit[], processes: Process[], faculty: string, today = todayInLima()): Records {
  const access = recordEditingAccess(processes, faculty, today)
  if (!access.allowed) throw new Error(access.reason)
  if (new Set(merits.map(merit => merit.id)).size !== merits.length) throw new Error('Hay méritos duplicados.')
  const normalized = merits.map(migrateMeritItem)
  for (const merit of normalized) {
    const old = records.merits.find(item => item.id === merit.id)
    if (old && JSON.stringify(migrateMeritItem(old)) === JSON.stringify(merit)) continue
    if (!isMeritItem(merit.itemId, merit.rubric) || getRecordItem(merit.itemId)?.name !== merit.subitem) {
      throw new Error('Selecciona un ítem válido y, cuando corresponda, uno de sus subítems.')
    }
  }
  return { ...records, merits: normalized, ...(records.presented && !records.presentedMerits ? { presentedMerits: structuredClone(records.merits.map(migrateMeritItem)) } : {}) }
}
export const instructions = [
  'Adjunta el título o grado académico. Se califica únicamente el más alto.',
  'Indica institución, duración y fecha. Registra eventos y capacitaciones por separado.',
  'Identifica el trabajo, su fecha y la constancia correspondiente.',
  'Adjunta los informes emitidos por el Departamento Académico.',
  'La comisión registra la clase magistral (máximo 8) y la entrevista (máximo 2).',
  'Indica cargo, período de ejercicio y resolución; o constancia de organización.',
  'Identifica el material y adjunta las constancias de revisión correspondientes.',
  'Indica idioma, nivel e institución acreditadora. Máximo 3 por idioma.',
  'Adjunta la constancia de consejería o de participación en tesis.',
  'Adjunta el resultado oficial de la encuesta aplicada por la Facultad.',
  'Identifica cada actividad y su evidencia documental.',
]
export const requiredRubrics = rubric.map((_, i) => i).filter(i => i !== 4)
export const missingRubrics = (records: Records) => requiredRubrics.filter(i => !records.merits.some(m => m.rubric === i && m.files.length > 0))
export const hasAttachments = (records: Records) => records.merits.some(m => m.files.length > 0)
export const canPresent = (records: Records) => !records.presented && records.draftMerits === undefined && hasAttachments(records)
export function presentationIssues(records: Records, processes: Process[], processId: string, faculty: string, today = todayInLima()) {
  const issues: string[] = []
  const process = processes.find(item => item.id === processId)
  if (!process || process.faculty !== faculty) issues.push('Selecciona una convocatoria de tu facultad.')
  else if (process.status !== 'Abierta' || process.start > today || process.end < today) issues.push('La convocatoria no está dentro del plazo de presentación.')
  if (records.presented || records.postulation) issues.push('Esta presentación ya está registrada.')
  if (records.draftMerits !== undefined) issues.push('Guarda los cambios pendientes antes de presentar.')
  if (!hasAttachments(records)) issues.push('Adjunta al menos una evidencia antes de presentar el legajo.')
  return issues
}
export function presentRecords(records: Records, processes: Process[], processId: string, teacherId: string, faculty: string, now = new Date()): Records {
  const issues = presentationIssues(records, processes, processId, faculty, now.toLocaleDateString('en-CA', { timeZone: 'America/Lima' }))
  if (issues.length) throw new Error(issues.join(' '))
  const presented = now.toISOString()
  return { ...records, processId, presented, presentedMerits: structuredClone(records.merits), postulation: {
    id: `POST-${crypto.randomUUID()}`, teacherId, processId, presentedAt: presented,
    versionIds: records.merits.flatMap(merit => merit.files.length ? [documentVersionId(merit.id, merit.files.at(-1)!.id)] : []),
  } }
}
export const canSendCorrections = (records: Records, today: string, hasUnsavedChanges: boolean) => {
  const pending = records.observations.filter(o => !o.sent && !o.resolved && !o.superseded)
  return !hasUnsavedChanges && pending.length > 0 && pending.every(o => !!o.deadline && o.deadline >= today && !!o.correction.trim())
}

export const isRecords = (value: unknown): value is Records => {
  if (!value || typeof value !== 'object') return false
  const v = value as Records
  if (v.presented !== undefined && (typeof v.presented !== 'string' || !Number.isFinite(Date.parse(v.presented)))) return false
  if (v.processId !== undefined && typeof v.processId !== 'string') return false
  if (v.correctionSent !== undefined && (typeof v.correctionSent !== 'string' || !Number.isFinite(Date.parse(v.correctionSent)))) return false
  if (v.postulation !== undefined) {
    const p = v.postulation
    if (!p || typeof p.id !== 'string' || typeof p.teacherId !== 'string' || p.processId !== v.processId || p.presentedAt !== v.presented || !Array.isArray(p.versionIds) || !p.versionIds.every(id => typeof id === 'string')) return false
  }
  if (v.presentedMerits !== undefined && !isRecords({ ...v, merits: v.presentedMerits, presentedMerits: undefined, draftMerits: undefined })) return false
  const validItem = (merit: Merit) => merit.itemId === undefined || (isMeritItem(merit.itemId, merit.rubric) && getRecordItem(merit.itemId)?.name === merit.subitem)
  if (!Array.isArray(v.merits) || !v.merits.every(merit => !!merit && validItem(merit))) return false
  if (Array.isArray(v.draftMerits) && !v.draftMerits.every(merit => !!merit && validItem(merit))) return false
  if (v.draftMerits !== undefined && (!Array.isArray(v.draftMerits) || !v.draftMerits.every(m => !!m && typeof m.id === 'string' && typeof m.description === 'string' && typeof m.subitem === 'string' && typeof m.date === 'string' && typeof m.institution === 'string' && typeof m.quantity === 'string' && Number.isInteger(m.rubric) && m.rubric >= 0 && m.rubric < rubric.length && Array.isArray(m.files) && m.files.every(isAttachment)))) return false
  return Array.isArray(v.merits) && v.merits.every(m => !!m && typeof m.id === 'string' && Number.isInteger(m.rubric) && m.rubric >= 0 && m.rubric < rubric.length && ['description', 'subitem', 'date', 'institution', 'quantity'].every(key => typeof m[key as keyof Merit] === 'string') && Number.isFinite(Date.parse(m.date)) && Array.isArray(m.files) && m.files.every(isAttachment)) && Array.isArray(v.observations) && v.observations.every(o => !!o && typeof o.id === 'string' && typeof o.title === 'string' && typeof o.detail === 'string' && Number.isInteger(o.rubric) && o.rubric >= 0 && o.rubric < rubric.length && typeof o.registered === 'string' && typeof o.correction === 'string' && typeof o.deadline === 'string' && Array.isArray(o.files) && o.files.every(isAttachment))
}
function isAttachment(file: Attachment) { return !!file && typeof file.id === 'string' && typeof file.date === 'string' && typeof file.name === 'string' && typeof file.content === 'string' && /^data:(application\/pdf|image\/(png|jpeg));base64,/.test(file.content) && Number.isInteger(file.version) }
export async function readAttachment(file: File, version = 1): Promise<Attachment> {
  if (!['application/pdf', 'image/png', 'image/jpeg'].includes(file.type)) throw new Error('Selecciona un PDF, PNG o JPG.')
  if (file.size > 2 * 1024 * 1024) throw new Error('El archivo debe pesar como máximo 2 MB.')
  const content = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'))
    reader.readAsDataURL(file)
  })
  return { id: crypto.randomUUID(), name: file.name, content, version, date: new Date().toISOString() }
}
