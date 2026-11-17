import type { Json, Resource, Row } from '../../api/resources.ts'
export type Field = { key: string; label: string; type?: 'text' | 'number' | 'date' | 'datetime-local' | 'email' | 'textarea' | 'boolean'; optional?: boolean; relation?: Resource | 'usuarios'; options?: [string, string][]; pattern?: string; min?: number; max?: number; step?: string }
export type Definition = { title: string; singular: string; fields: Field[]; create?: boolean; edit?: boolean; remove?: boolean; hint?: string }
const field = (key: string, label: string, type: Field['type'] = 'text', optional = false): Field => ({ key, label, type, optional })
const rel = (key: string, label: string, relation: Field['relation'], optional = false): Field => ({ key, label, relation, optional })
const options = (key: string, label: string, values: string[], optional = false): Field => ({ key, label, options: values.map(v => [v, v]), optional })
const amount = (key: string, label: string, optional = false): Field => ({ key, label, type: 'number', min: 0, step: '0.001', optional })
const date = (key: string, label: string, optional = false) => field(key, label, 'date', optional)
const stamp = (key: string, label: string, optional = false) => field(key, label, 'datetime-local', optional)
const text = (key: string, label: string, optional = false) => field(key, label, 'text', optional)
const flag = (key: string, label: string) => field(key, label, 'boolean')
const catalog = { create: true, edit: true, remove: true }
export const definitions: Record<Resource, Definition> = {
  docentes: { title: 'Docentes', singular: 'docente', create: true, edit: true, fields: [rel('id_departamento', 'Departamento académico', 'departamentos'), options('categoria', 'Categoría', ['AUXILIAR', 'ASOCIADO', 'PRINCIPAL']), { ...text('dni', 'DNI'), pattern: '[0-9]{8}' }, text('nombres', 'Nombres'), text('apellidos', 'Apellidos'), field('correo_institucional', 'Correo institucional', 'email'), text('modalidad', 'Modalidad'), text('regimen', 'Régimen', true), date('fecha_nombramiento', 'Fecha de nombramiento'), date('fecha_auxiliar', 'Fecha de categoría auxiliar', true), date('fecha_asociado', 'Fecha de categoría asociado', true), date('fecha_principal', 'Fecha de categoría principal', true)] },
  facultades: { ...catalog, title: 'Facultades', singular: 'facultad', fields: [{ ...text('codigo_facultad', 'Código de facultad'), pattern: '.{3}' }, text('nombre', 'Nombre')] },
  departamentos: { ...catalog, title: 'Departamentos', singular: 'departamento', fields: [rel('id_facultad', 'Facultad', 'facultades'), text('nombre', 'Nombre')] },
  'tipos-documento': { ...catalog, title: 'Tipos de documento', singular: 'tipo de documento', fields: [text('nombre', 'Nombre')] },
  tablas: { ...catalog, title: 'Tablas de calificación', singular: 'tabla', fields: [text('resolucion', 'Resolución'), date('fecha_en_vigencia', 'Inicio de vigencia'), date('fecha_cese', 'Cese de vigencia', true), flag('activa', 'Activa'), amount('puntaje_minimo', 'Puntaje mínimo')] },
  rubros: { ...catalog, title: 'Rubros', singular: 'rubro', fields: [rel('id_tabla_calificacion', 'Tabla', 'tablas'), { ...field('numero', 'Número', 'number'), min: 1 }, text('denominacion', 'Denominación'), amount('puntaje_maximo', 'Puntaje máximo'), flag('modo_acumulacion', 'Acumular puntajes')] },
  subrubros: { ...catalog, title: 'Subrubros', singular: 'subrubro', fields: [rel('id_rubro', 'Rubro', 'rubros'), text('descripcion', 'Descripción'), { ...field('orden', 'Orden', 'number'), min: 1 }, amount('puntaje_maximo', 'Puntaje máximo'), flag('modo_acumulacion', 'Acumular puntajes')] },
  items: { ...catalog, title: 'Ítems', singular: 'ítem', fields: [rel('id_sub_rubro', 'Subrubro', 'subrubros'), { key: 'unidad', label: 'Unidad', options: [['0','Unidad'],['1','Años'],['2','Idioma']] }, text('descripcion', 'Descripción'), amount('puntaje_por_unidad', 'Puntaje por unidad'), amount('limite_aplicable', 'Límite aplicable', true), amount('bonificacion_por_unidad', 'Bonificación por unidad', true)] },
  convocatorias: { title: 'Convocatorias', singular: 'convocatoria', create: true, edit: true, fields: [rel('id_facultad', 'Facultad', 'facultades'), rel('id_tabla_calificacion', 'Tabla de calificación', 'tablas'), { key: 'tipo_proceso', label: 'Tipo de proceso', type: 'boolean', options: [['false','Ratificación'],['true','Promoción']] }, text('num_resolucion', 'Resolución', true), stamp('fecha_apertura', 'Apertura'), stamp('fecha_cierre', 'Cierre', true), { key: 'estado', label: 'Estado', options: [['0','Abierta'],['1','Cerrada'],['2','Anulada']] }] },
  comisiones: { title: 'Comisiones', singular: 'comisión', create: true, edit: true, fields: [rel('id_convocatoria', 'Convocatoria', 'convocatorias'), rel('id_departamento', 'Departamento', 'departamentos'), date('fecha_instalacion', 'Instalación', true)] },
  'miembros-comision': { title: 'Miembros de comisión', singular: 'miembro', create: true, edit: true, fields: [rel('id_comision','Comisión','comisiones'), rel('id_usuario','Usuario','usuarios'), text('cargo','Cargo'), date('fecha_incorporacion','Incorporación'), date('fecha_termino','Término',true)] },
  'asignaciones-comision': { title: 'Asignaciones de expedientes', singular: 'asignación', create: true, fields: [rel('id_postulacion','Postulación','postulaciones'), rel('id_comision','Comisión','comisiones'), date('fecha','Fecha')] },
  legajos: { title: 'Legajos', singular: 'legajo', fields: [rel('id_docente','Docente','docentes'),date('fecha_apertura','Apertura')] },
  meritos: { title: 'Méritos', singular: 'mérito', create: true, edit: true, remove: true, fields: [rel('id_legajo','Legajo','legajos'), text('descripcion','Descripción'), date('fecha_merito','Fecha del mérito'), rel('tipo_documento','Tipo de documento','tipos-documento',true)] },
  documentos: { title: 'Versiones de documentos', singular: 'versión de documento', create: true, remove: true, hint: 'Registra la referencia de un archivo ya almacenado. La subida de archivos aún no está disponible. Para corregir un documento, registra otra versión.', fields: [rel('id_registro_merito','Mérito','meritos'), { ...field('numero_version','Número de versión','number'), min: 1 }, text('nombre_archivo','Nombre del archivo'), text('ruta_archivo','Referencia del archivo')] },
  postulaciones: { title: 'Postulaciones', singular: 'postulación', create: true, fields: [rel('id_convocatoria','Convocatoria','convocatorias'),rel('id_legajo','Legajo','legajos'),options('categoria_solicitada','Categoría solicitada',['ASOCIADO','PRINCIPAL'],true)] },
  presentaciones: { title: 'Méritos presentados', singular: 'presentación de mérito', create: true, hint: 'Selecciona un ítem o un subrubro sin ítems de la tabla de tu convocatoria. La versión debe corresponder al mérito seleccionado.', fields: [rel('id_postulacion','Postulación','postulaciones'),rel('id_registro_merito','Mérito','meritos'),rel('id_version_doc','Versión del documento','documentos'), rel('id_sub_rubro','Subrubro (si no tiene ítems)','subrubros',true),rel('id_item','Ítem','items',true),amount('cantidad_declarada','Cantidad declarada')] },
  evaluaciones: { title: 'Evaluaciones', singular: 'evaluación', create: true, fields: [rel('id_comision_asignada','Expediente asignado','asignaciones-comision')] },
  'evaluaciones-merito': { title: 'Puntajes de méritos', singular: 'puntaje', fields: [rel('id_evaluacion_legajo','Evaluación','evaluaciones'),rel('id_presentacion_m','Mérito presentado','presentaciones'),amount('cantidad_acreditada','Cantidad acreditada',true),amount('puntaje_calculado','Puntaje propuesto',true),amount('puntaje_asignado','Puntaje asignado',true)] },
  pruebas: { title: 'Pruebas de evaluación', singular: 'prueba', create: true, fields: [rel('id_evaluacion_legajo','Evaluación','evaluaciones'),options('denominacion','Prueba',['CLASE MAGISTRAL','ENTREVISTA PERSONAL'])] },
  'detalles-prueba': { title: 'Detalle de pruebas', singular: 'detalle', fields: [rel('id_prueba_evaluacion','Prueba','pruebas'),text('denominacion','Denominación'),amount('puntaje','Puntaje',true)] },
  ajustes: { title: 'Historial de ajustes', singular: 'ajuste', fields: [amount('puntaje_anterior','Puntaje anterior'),amount('puntaje_nuevo','Puntaje nuevo'),text('justificacion','Justificación')] },
  validaciones: { title: 'Validación documental', singular: 'validación', create: true, edit: true, fields: [rel('id_presentacion_m','Mérito presentado','presentaciones'),{ key: 'decision', label: 'Decisión', type: 'boolean', optional: true, options: [['true','Conforme'],['false','No conforme']] }] },
  observaciones: { title: 'Observaciones', singular: 'observación', create: true, edit: true, fields: [rel('id_validacion','Validación','validaciones'),field('justificacion','Justificación','textarea'),stamp('fecha_limite','Fecha límite',true),flag('estado','Resuelta')] },
  subsanaciones: { title: 'Subsanaciones', singular: 'subsanación', create: true, fields: [rel('id_observacion_documental','Observación','observaciones'),rel('id_version_documento','Nueva versión','documentos'),field('descripcion_respuesta','Respuesta','textarea')] },
  informes: { title: 'Informes', singular: 'informe', fields: [rel('id_evaluacion_legajo','Evaluación','evaluaciones'),field('numero','Número','number'),field('version','Versión','number'),flag('estado_publicacion','Publicado'),stamp('fecha_emision','Emisión',true)] },
}
export function rowLabel(row: Row): string {
  if ('codigo_facultad' in row || ('id_facultad' in row && 'nombre' in row)) {
    return String(row.nombre || 'Registro')
  }
  if ('id_tabla_calificacion' in row && 'fecha_apertura' in row) {
    return row.num_resolucion ? String(row.num_resolucion) : `Convocatoria · #${row.id}`
  }
  if ('id_convocatoria' in row && 'id_departamento' in row) {
    return `Comisión · #${row.id}`
  }
  if ('id_comision' in row && 'id_usuario' in row) {
    return row.cargo ? `Miembro · ${row.cargo}` : `Miembro · #${row.id}`
  }
  const name = row.nombres ? `${row.nombres} ${row.apellidos}` : row.nombre ?? row.descripcion ?? row.denominacion ?? row.resolucion ?? row.num_resolucion ?? row.nombre_archivo ?? row.justificacion ?? row.descripcion_respuesta
  return `${name || 'Registro'} · #${row.id}`
}
export function serialize(fields: Field[], draft: Record<string, string>, editing: boolean): Record<string, Json> {
  return Object.fromEntries(fields.filter(f => !(editing && f.relation)).map(f => {
    const value = draft[f.key]?.trim() ?? ''
    if (!value && !f.optional) throw new Error(`Completa ${f.label.toLowerCase()}.`)
    if (!value) return [f.key, null]
    if (f.type === 'number' || f.relation) {
      const number = Number(value)
      if (!Number.isFinite(number) || (f.relation && (!Number.isSafeInteger(number) || number < 1))) throw new Error(`${f.label}: número inválido.`)
      return [f.key, number]
    }
    if (f.type === 'boolean') return [f.key, value === 'true']
    if (f.type === 'datetime-local') return [f.key, new Date(`${value}-05:00`).toISOString()]
    return [f.key, value]
  }))
}

export function statusLabel(resource: Resource, row: Row): string | undefined {
  const states: Partial<Record<Resource, string[]>> = {
    convocatorias: ['Abierta', 'Cerrada', 'Anulada'],
    postulaciones: ['Recibida', 'Aceptada', 'Rechazada'],
    presentaciones: ['Aceptada', 'Observada', 'Rechazada'],
    evaluaciones: ['Pendiente', 'Emitida', 'Con reclamo'],
  }
  if (states[resource]) return row.estado == null ? 'Estado sin registrar' : states[resource]![Number(row.estado)]
  if (resource === 'subsanaciones') return row.estado_revision ? 'Aprobada' : 'Pendiente de revisión'
  if (resource === 'observaciones') return row.estado ? 'Subsanada' : 'Pendiente de subsanar'
  return undefined
}
