import type { RouteId } from './navigation'

export const evaluationViews: RouteId[] = ['documentos', 'calificacion', 'recomendaciones', 'informes']
export const teacherTasks = [
  { id: 'registro', label: 'Méritos y documentos' },
  { id: 'presentacion', label: 'Presentación' },
  { id: 'estado', label: 'Seguimiento' },
  { id: 'subsanacion', label: 'Subsanaciones' },
] as const
export const evaluationTasks = [
  { id: 'documentos', label: 'Documentación' },
  { id: 'calificacion', label: 'Calificación' },
  { id: 'recomendaciones', label: 'Recomendación' },
  { id: 'informes', label: 'Informes' },
] as const

