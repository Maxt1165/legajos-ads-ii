import { useState } from 'react'
import { rubric } from '../evaluation/model.ts'

export type RecordView = 'registro' | 'presentacion' | 'estado' | 'subsanacion' | 'consulta' | 'calificacion'
export const recordNavigation: { view: RecordView; code: string; label: string; title: string; description: string; path: string }[] = [
  { view: 'registro', code: '01', label: 'Registrar mi legajo', title: 'Mi legajo docente', description: 'Registra tus méritos y adjunta la evidencia de cada rubro.', path: '/registrar-legajo' },
  { view: 'presentacion', code: '02', label: 'Presentar legajo', title: 'Presentación del legajo', description: 'Comprueba la documentación antes de confirmar tu postulación.', path: '/presentar-legajo' },
  { view: 'estado', code: '03', label: 'Estado y observaciones', title: 'Seguimiento de mi legajo', description: 'Consulta el estado y el detalle de las observaciones documentales.', path: '/estado-legajo' },
  { view: 'subsanacion', code: '04', label: 'Subsanar observaciones', title: 'Subsanación documental', description: 'Prepara las correcciones y envíalas a la comisión evaluadora.', path: '/subsanar-observaciones' },
  { view: 'consulta', code: '05', label: 'Consultar legajos', title: 'Legajos asignados', description: 'Busca un docente asignado a tu comisión y consulta su documentación.', path: '/consultar-legajos' },
  { view: 'calificacion', code: '07', label: 'Calificar legajo', title: 'Calificación del legajo', description: 'Revisa los puntajes y registra ajustes, clase magistral y entrevista.', path: '/calificar-legajo' },
]
export type Attachment = { id: string; name: string; content: string; version: number; date: string }
export type Merit = { id: string; rubric: number; subitem: string; description: string; date: string; institution: string; quantity: string; files: Attachment[] }
export type Observation = { id: string; title: string; detail: string; rubric: number; registered: string; deadline: string; correction: string; files: Attachment[]; sent?: string; resolved?: boolean; evidenceId?: string; versionId?: string; superseded?: boolean }
export type Records = { merits: Merit[]; draftMerits?: Merit[]; presented?: string; observations: Observation[]; correctionSent?: string }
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

// Archivos y formularios se conservan juntos; una escritura fallida no borra la sesión.
export function useLocalState<T>(key: string, initial: T, valid: (value: unknown) => value is T) {
  const [loaded] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return { value: initial, notice: '' }
      const value: unknown = JSON.parse(raw)
      if (!valid(value)) throw new Error('Formato inválido')
      return { value, notice: '' }
    } catch { return { value: initial, notice: 'No se pudieron recuperar los datos guardados de esta sección.' } }
  })
  const [value, setValue] = useState(loaded.value)
  const [notice, setNotice] = useState(loaded.notice)
  function save(next: T) {
    setValue(next)
    try { localStorage.setItem(key, JSON.stringify(next)); setNotice('') }
    catch { setNotice('No se pudo guardar en el navegador. Los cambios permanecen durante esta sesión; reduce el tamaño de los archivos antes de salir.') }
  }
  return { value, save, notice }
}
export const isRecords = (value: unknown): value is Records => {
  if (!value || typeof value !== 'object') return false
  const v = value as Records
  return (v.draftMerits === undefined || (Array.isArray(v.draftMerits) && v.draftMerits.every(m => !!m && typeof m.id === 'string' && typeof m.description === 'string' && typeof m.date === 'string' && typeof m.institution === 'string' && Number.isInteger(m.rubric) && m.rubric >= 0 && m.rubric < rubric.length && Array.isArray(m.files) && m.files.every(isAttachment)))) && Array.isArray(v.merits) && v.merits.every(m => typeof m.id === 'string' && Number.isInteger(m.rubric) && m.rubric >= 0 && m.rubric < rubric.length && typeof m.description === 'string' && typeof m.subitem === 'string' && Array.isArray(m.files) && m.files.every(isAttachment)) && Array.isArray(v.observations) && v.observations.every(o => typeof o.id === 'string' && typeof o.correction === 'string' && typeof o.deadline === 'string' && Array.isArray(o.files) && o.files.every(isAttachment))
}
function isAttachment(file: Attachment) { return typeof file.name === 'string' && typeof file.content === 'string' && /^data:(application\/pdf|image\/(png|jpeg));base64,/.test(file.content) && Number.isInteger(file.version) }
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
