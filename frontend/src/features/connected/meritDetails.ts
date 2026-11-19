import type { Json } from '../../api/resources.ts'
import { serialize } from './schema.ts'
import type { Field } from './schema.ts'
export const meritDetails: Field[] = [
  { key: 'evento.extranjero', label: 'Evento en el extranjero', type: 'boolean', optional: true },
  { key: 'evento.caracter_internacional', label: 'Evento internacional', type: 'boolean', optional: true },
  ...['extranjero', 'implica_calificacion', 'institucion_publica', 'universidad_acreditada'].map((key, i): Field => ({ key: `capacitacion.${key}`, label: ['Capacitación en el extranjero', 'Capacitación con calificación', 'Institución pública', 'Universidad acreditada'][i], type: 'boolean', optional: true })),
  { key: 'informe_departamental.porcentaje_cumplimiento', label: 'Cumplimiento departamental (%)', type: 'number', min: 0, max: 100, step: '0.001', optional: true },
  { key: 'cargo.fecha_inicio', label: 'Inicio del cargo', type: 'date', optional: true },
  { key: 'cargo.fecha_fin', label: 'Fin del cargo', type: 'date', optional: true },
  { key: 'cargo.meses_acreditados', label: 'Meses acreditados en el cargo', type: 'number', min: 0, optional: true },
  { key: 'idioma.codigo', label: 'Código de idioma', optional: true },
  ...['es_materno','certificado_instituto_unp','certificado_instituto_acreditado'].map((key, i): Field => ({ key: `idioma.${key}`, label: ['Idioma materno','Certificado del instituto UNP','Certificado de instituto acreditado'][i], type: 'boolean', optional: true })),
  { key: 'consejeria.porcentaje_cumplimiento', label: 'Cumplimiento de consejería (%)', type: 'number', min: 0, max: 100, step: '0.001', optional: true },
  { key: 'consejeria.constancia_jefe_departamento', label: 'Constancia del jefe de departamento', type: 'boolean', optional: true },
  { key: 'encuesta.resultado', label: 'Resultado de encuesta (%)', type: 'number', min: 0, max: 100, step: '0.001', optional: true },
]
export function specificData(draft: Record<string, string>, previous: Json = {}) {
  const result: Record<string, Json> = previous && typeof previous === 'object' && !Array.isArray(previous) ? structuredClone(previous) : {}
  for (const [key, value] of Object.entries(serialize(meritDetails, draft, false))) {
    const [group, name] = key.split('.')
    const old = result[group]
    const nested: Record<string, Json> = old && typeof old === 'object' && !Array.isArray(old) ? old : {}
    if (value == null) delete nested[name]; else nested[name] = value
    if (Object.keys(nested).length) result[group] = nested; else delete result[group]
  }
  return result
}
