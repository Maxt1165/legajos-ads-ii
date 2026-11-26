import type { Catalogo, Json, Row } from '../../api/resources.ts'
import { meritDetails } from './meritDetails.ts'
import { serialize } from './schema.ts'
import type { Field } from './schema.ts'

/** Rubro cuya calificación registra la comisión (pruebas); no se carga como mérito. */
export const COMMISSION_RUBRO = 5

/** Grupos de `datos_especificos` que administra el formulario según rubro/subrubro. */
const MANAGED_GROUPS = ['evento', 'capacitacion', 'informe_departamental', 'cargo', 'idioma', 'consejeria', 'encuesta'] as const

export type Clasificacion = { id_tabla_calificacion: number; rubro_numero: number; id_sub_rubro: number; id_item: number | null }
export type Picked = { rubro: string; sub: string; item: string }
export const emptyPick: Picked = { rubro: '', sub: '', item: '' }

const flag = (key: string, label: string): Field => ({ key, label, type: 'boolean' })
const percent = (key: string, label: string): Field => ({ key, label, type: 'number', min: 0, max: 100, step: '0.001' })

/** Campos específicos que exige el cálculo (`app.propuesta_merito`) para cada concepto. */
export function meritFieldsFor(rubro: number, orden: number, draft: Record<string, string>): Field[] {
  switch (rubro) {
    case 2:
      if (orden === 1) return [flag('evento.extranjero', '¿El evento fue en el extranjero?'), flag('evento.caracter_internacional', '¿El evento tiene carácter internacional?')]
      return [
        flag('capacitacion.extranjero', '¿La capacitación se realizó en el extranjero?'),
        ...(draft['capacitacion.extranjero'] === 'true' ? [
          flag('capacitacion.implica_calificacion', '¿Implica calificación?'),
          flag('capacitacion.institucion_publica', '¿Se realizó en una institución pública?'),
          flag('capacitacion.universidad_acreditada', '¿Se realizó en una universidad acreditada?'),
        ] : []),
      ]
    case 4:
      return [percent('informe_departamental.porcentaje_cumplimiento', 'Porcentaje de cumplimiento (%)')]
    case 6:
      if (orden !== 1) return []
      return [
        { key: 'cargo.fecha_inicio', label: 'Inicio del cargo', type: 'date' },
        { key: 'cargo.fecha_fin', label: 'Fin del cargo', type: 'date' },
        { key: 'cargo.meses_acreditados', label: 'Meses acreditados en el cargo', type: 'number', min: 0, step: '1' },
      ]
    case 8:
      return [
        { key: 'idioma.codigo', label: 'Código del idioma (p. ej. en, fr)' },
        flag('idioma.es_materno', '¿Es tu idioma materno?'),
        ...(draft['idioma.es_materno'] === 'false' ? [
          flag('idioma.certificado_instituto_unp', 'Certificado del Instituto de Idiomas UNP'),
          flag('idioma.certificado_instituto_acreditado', 'Certificado de un instituto acreditado'),
        ] : []),
      ]
    case 9:
      if (orden !== 1) return []
      return [percent('consejeria.porcentaje_cumplimiento', 'Cumplimiento de la consejería (%)'), flag('consejeria.constancia_jefe_departamento', 'Cuenta con constancia del Jefe de Departamento')]
    case 10:
      return [percent('encuesta.resultado', 'Resultado de la encuesta (0 a 100)')]
    default:
      return []
  }
}

/** Validaciones cruzadas que el backend rechazaría después de guardar. */
export function meritSpecificError(draft: Record<string, string>): string | null {
  const start = draft['cargo.fecha_inicio']?.trim()
  const end = draft['cargo.fecha_fin']?.trim()
  if (start && end && end < start) return 'El fin del cargo no puede ser anterior a su inicio.'
  const months = draft['cargo.meses_acreditados']?.trim()
  if (months && !Number.isInteger(Number(months))) return 'Los meses acreditados deben ser un número entero.'
  return null
}

function asObject(value: Json | undefined): Record<string, Json> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : null
}

/** Conserva propiedades ajenas, reemplaza los grupos del concepto y registra la clasificación elegida. */
export function buildSpecificData(fields: Field[], draft: Record<string, string>, previous: Json | undefined, clasificacion: Clasificacion | null): Record<string, Json> {
  const result: Record<string, Json> = structuredClone(asObject(previous) ?? {})
  for (const group of MANAGED_GROUPS) delete result[group]
  delete result.clasificacion
  for (const [key, value] of Object.entries(serialize(fields, draft, false))) {
    if (value == null) continue
    const [group, name] = key.split('.')
    result[group] = { ...(asObject(result[group]) ?? {}), [name]: value }
  }
  if (clasificacion) result.clasificacion = clasificacion
  return result
}

/** Valores del formulario a partir de los datos guardados de un mérito. */
export function extraFromData(datos: Json | undefined): Record<string, string> {
  const data = asObject(datos)
  return Object.fromEntries(meritDetails.map(field => {
    const [group, name] = field.key.split('.')
    const value = asObject(data?.[group])?.[name]
    return [field.key, value != null ? String(value) : '']
  }))
}

export function readClasificacion(datos: Json | undefined): Clasificacion | null {
  const value = asObject(asObject(datos)?.clasificacion)
  if (!value) return null
  const table = Number(value.id_tabla_calificacion)
  const rubro = Number(value.rubro_numero)
  const sub = Number(value.id_sub_rubro)
  if (![table, rubro, sub].every(Number.isInteger)) return null
  return { id_tabla_calificacion: table, rubro_numero: rubro, id_sub_rubro: sub, id_item: value.id_item == null ? null : Number(value.id_item) }
}

/** Méritos anteriores sin clasificación: se deduce rubro/subrubro por los datos específicos que ya tienen. */
function inferFromGroups(datos: Json | undefined): { rubro: number; orden: number } | null {
  const data = asObject(datos)
  const known: [string, number, number][] = [['evento', 2, 1], ['capacitacion', 2, 2], ['informe_departamental', 4, 1], ['cargo', 6, 1], ['idioma', 8, 1], ['consejeria', 9, 1], ['encuesta', 10, 1]]
  const found = known.find(([group]) => asObject(data?.[group]) !== null)
  return found ? { rubro: found[1], orden: found[2] } : null
}

/** Rubro/subrubro/ítem a preseleccionar al editar un mérito. */
export function resolveInitial(catalogo: Catalogo, datos: Json | undefined): Picked {
  const saved = readClasificacion(datos)
  if (saved) {
    const rubro = catalogo.rubros.find(r => r.numero === saved.rubro_numero)
    const sub = rubro?.subrubros.find(s => s.id === saved.id_sub_rubro)
    if (rubro && sub) return { rubro: String(rubro.id), sub: String(sub.id), item: saved.id_item != null && sub.items.some(i => i.id === saved.id_item) ? String(saved.id_item) : '' }
  }
  const inferred = inferFromGroups(datos)
  if (!inferred) return emptyPick
  const rubro = catalogo.rubros.find(r => r.numero === inferred.rubro)
  const sub = rubro?.subrubros.find(s => Number(s.orden) === inferred.orden)
  return rubro && sub ? { rubro: String(rubro.id), sub: String(sub.id), item: '' } : emptyPick
}

/** Texto «Rubro › Subrubro › Ítem» para mostrar un mérito ya clasificado. */
export function describeClasificacion(datos: Json | undefined, catalogo?: Catalogo): string | null {
  const saved = readClasificacion(datos)
  if (!saved || !catalogo) return null
  const rubro = catalogo.rubros.find(r => r.numero === saved.rubro_numero)
  const sub = rubro?.subrubros.find(s => s.id === saved.id_sub_rubro)
  if (!rubro || !sub) return null
  const item = saved.id_item != null ? sub.items.find(i => i.id === saved.id_item) : undefined
  return [`${rubro.numero}. ${rubro.denominacion}`, sub.descripcion, item?.descripcion].filter(Boolean).join(' › ')
}

/** Tabla vigente: la activa de mayor id; si no hay, la de mayor id. */
export function pickActiveTable(tables: Row[]): Row | undefined {
  const byIdDesc = [...tables].sort((a, b) => Number(b.id) - Number(a.id))
  return byIdDesc.find(t => t.activa === true) ?? byIdDesc[0]
}

const instructionLabels: Record<string, string> = {
  generales: 'Generales',
  documentacion: 'Documentación',
  regla_exclusion: 'Regla de exclusión',
  regla_bonificacion: 'Regla de bonificación',
}

function formatInstructionLabel(key: string): string {
  if (instructionLabels[key]) return instructionLabels[key]
  const spaced = key.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim()
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key
}

/** Indicaciones del reglamento guardadas en `instrucciones` de un rubro o subrubro. */
export function extractInstructions(value: Json | undefined): Array<[string, string]> {
  const object = asObject(value)
  if (!object) return []
  const source = asObject(object.instrucciones) ?? object
  return Object.entries(source)
    .filter(([, text]) => text != null && String(text).trim() !== '')
    .map(([key, text]) => [formatInstructionLabel(key), String(text).trim()])
}
