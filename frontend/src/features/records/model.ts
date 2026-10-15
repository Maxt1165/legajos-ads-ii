import { rubric } from '../evaluation/model.ts'

export type RecordView = 'registro' | 'presentacion' | 'estado' | 'subsanacion' | 'consulta' | 'calificacion'
export type Attachment = { id: string; name: string; content: string; version: number; date: string }
export type Merit = { id: string; rubric: number; subitem: string; description: string; date: string; institution: string; quantity: string; files: Attachment[] }
export type Observation = { id: string; evidenceId?: string; evidenceVersion?: number; versionId?: string; superseded?: boolean; title: string; detail: string; rubric: number; registered: string; deadline: string; correction: string; files: Attachment[]; sent?: string; resolved?: boolean }
export type Records = { merits: Merit[]; draftMerits?: Merit[]; processId?: string; presented?: string; observations: Observation[]; correctionSent?: string }
export const initialRecords: Records = { merits: [], observations: [] }
export const subitems = [
  ['Título profesional', 'Maestría', 'Doctorado'],
  ['Participación en eventos académicos', 'Capacitaciones universitarias', 'Semestres de posgrado'],
  ['Trabajo de investigación', 'Tesis o tesina'],
  ['Asistencia a clases', 'Asistencia a reuniones', 'Cumplimiento en reuniones', 'Tareas y actas', 'Desempeño docente'],
  ['Clase magistral', 'Entrevista personal'],
  ['Desempeño de cargos', 'Organización de eventos'],
  ['Módulo de enseñanza', 'Libro'], ['Idioma certificado'],
  ['Consejería', 'Patrocinio de tesis', 'Jurado de tesis'], ['Encuesta de alumnos'], ['Actividad de responsabilidad social'],
]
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
export const canSendCorrections = (records: Records, today: string, hasUnsavedChanges: boolean) => {
  const pending = records.observations.filter(o => !o.sent && !o.resolved && !o.superseded)
  return !hasUnsavedChanges && pending.length > 0 && pending.every(o => !!o.deadline && o.deadline >= today && !!o.correction.trim() && o.files.length > 0)
}

export const isRecords = (value: unknown): value is Records => {
  if (!value || typeof value !== 'object') return false
  const v = value as Records
  if (v.presented !== undefined && (typeof v.presented !== 'string' || !Number.isFinite(Date.parse(v.presented)))) return false
  if (v.processId !== undefined && typeof v.processId !== 'string') return false
  if (v.correctionSent !== undefined && (typeof v.correctionSent !== 'string' || !Number.isFinite(Date.parse(v.correctionSent)))) return false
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
