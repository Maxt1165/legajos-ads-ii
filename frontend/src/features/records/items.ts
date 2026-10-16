export type RecordItem = { id: string; name: string; rubric: number; parentId?: string }

// Identificadores estables: no dependen de la posición ni del texto visible.
const catalog: [number, string, string, string?][] = [
  [0, 'titulo-profesional', 'Título profesional'], [0, 'maestria', 'Maestría'], [0, 'doctorado', 'Doctorado'],
  [1, 'eventos-academicos', 'Participación en eventos académicos'], [1, 'capacitaciones', 'Capacitaciones universitarias'], [1, 'semestres-posgrado', 'Semestres de posgrado'],
  [2, 'investigacion', 'Trabajo de investigación'], [2, 'tesis-tesina', 'Tesis o tesina'],
  [3, 'asistencia-clases', 'Asistencia a clases'], [3, 'asistencia-reuniones', 'Asistencia a reuniones'], [3, 'cumplimiento-reuniones', 'Cumplimiento en reuniones'], [3, 'tareas-actas', 'Tareas y actas'], [3, 'desempeno-docente', 'Desempeño docente'],
  [4, 'clase-magistral', 'Clase magistral'], [4, 'entrevista', 'Entrevista personal'],
  [5, 'cargos', 'Desempeño de cargos'], [5, 'organizacion-eventos', 'Organización de eventos'],
  [6, 'modulo', 'Módulo de enseñanza'], [6, 'libro', 'Libro'], [7, 'idioma', 'Idioma certificado'],
  [8, 'consejeria', 'Consejería'], [8, 'asesoria-tesis', 'Asesoría de tesis'],
  [8, 'patrocinio-tesis', 'Patrocinio de tesis', 'asesoria-tesis'], [8, 'jurado-tesis', 'Jurado de tesis', 'asesoria-tesis'],
  [9, 'encuesta', 'Encuesta de alumnos'], [10, 'responsabilidad-social', 'Actividad de responsabilidad social'],
]
export const recordItems: readonly RecordItem[] = catalog.map(([rubric, id, name, parentId]) => ({ id, name, rubric, ...(parentId ? { parentId } : {}) }))
export const getRecordItem = (id: string | undefined) => recordItems.find(item => item.id === id)
export const childItems = (id: string) => recordItems.filter(item => item.parentId === id)
export const rootItems = (rubric: number) => recordItems.filter(item => item.rubric === rubric && !item.parentId)
export const isMeritItem = (itemId: string | undefined, rubric: number) => {
  const item = getRecordItem(itemId)
  return !!item && item.rubric === rubric && childItems(item.id).length === 0
}
/** Los registros antiguos se vinculan por su etiqueta sin descartar valores desconocidos. */
export function resolveMeritItem(merit: { itemId?: string; rubric: number; subitem: string }) {
  if (merit.itemId !== undefined) return getRecordItem(merit.itemId)
  return recordItems.find(item => item.rubric === merit.rubric && item.name === merit.subitem && !childItems(item.id).length)
}
