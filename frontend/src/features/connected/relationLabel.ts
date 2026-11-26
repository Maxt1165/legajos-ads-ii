import type { Json, Resource, Row } from '../../api/resources'
import { rowLabel, type Choices } from './schema'

function formatShortNumericDate(value: Json | undefined): string {
  if (!value) return ''
  const raw = String(value)
  const parsed = new Date(raw.includes('T') ? raw : `${raw}T12:00:00-05:00`)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Lima',
  }).format(parsed)
}

/** Construye una etiqueta legible para una comisión a partir de su departamento, fecha y resolución. */
export function formatComisionLabel(row: Row, choices: Choices): string {
  const dept = choices.departamentos?.find(d => d.id === row.id_departamento)
  const deptName = dept ? String(dept.abreviatura || dept.nombre || '') : ''
  const base = deptName ? `Comisión de ${deptName}` : `Comisión · #${row.id}`
  const dateText = formatShortNumericDate(row.fecha_instalacion)
  const conv = choices.convocatorias?.find(c => c.id === row.id_convocatoria)
  const convText = conv?.num_resolucion ? ` · ${String(conv.num_resolucion)}` : ''
  return `${base}${dateText ? ` del ${dateText}` : ''}${convText}`
}

/** Construye una etiqueta legible para un registro relacionado en selectores y tablas. */
export function relationLabel(relation: Resource | 'usuarios', row: Row, choices: Choices): string {
  if (relation === 'comisiones') return formatComisionLabel(row, choices)
  if (relation === 'legajos') {
    const teacher = choices.docentes?.find(d => d.id === row.id_docente)
    return teacher ? `Legajo de ${String(teacher.nombres)} ${String(teacher.apellidos)}` : `Legajo · ${formatShortNumericDate(row.fecha_apertura) || `#${row.id}`}`
  }
  if (relation === 'postulaciones') {
    const legajo = choices.legajos?.find(l => l.id === row.id_legajo)
    const teacher = legajo ? choices.docentes?.find(d => d.id === legajo.id_docente) : undefined
    const teacherText = teacher ? `${String(teacher.nombres)} ${String(teacher.apellidos)} · ` : ''
    const typeText = row.categoria_solicitada ? `Promoción (${String(row.categoria_solicitada)})` : 'Ratificación'
    return `${teacherText}${typeText}`
  }
  if (relation === 'presentaciones') {
    const merit = choices.meritos?.find(m => m.id === row.id_registro_merito)
    return merit ? `${String(merit.descripcion)} (Cant.: ${String(row.cantidad_declarada)})` : rowLabel(row)
  }
  if (relation === 'asignaciones-comision') {
    const post = choices.postulaciones?.find(p => p.id === row.id_postulacion)
    return post ? relationLabel('postulaciones', post, choices) : `Postulación #${row.id_postulacion}`
  }
  if (relation === 'evaluaciones') {
    const assign = choices['asignaciones-comision']?.find(a => a.id === row.id_comision_asignada)
    return assign ? `Evaluación · ${relationLabel('asignaciones-comision', assign, choices)}` : `Evaluación · #${row.id}`
  }
  if (relation === 'validaciones') {
    const pres = choices.presentaciones?.find(p => p.id === row.id_presentacion_m)
    return pres ? `Validación · ${relationLabel('presentaciones', pres, choices)}` : rowLabel(row)
  }
  if (relation === 'observaciones') {
    const val = choices.validaciones?.find(v => v.id === row.id_validacion)
    const pres = val ? choices.presentaciones?.find(p => p.id === val.id_presentacion_m) : undefined
    const merit = pres ? choices.meritos?.find(m => m.id === pres.id_registro_merito) : undefined
    return merit ? `${String(merit.descripcion)}: ${String(row.justificacion)}` : String(row.justificacion || rowLabel(row))
  }
  return rowLabel(row)
}
