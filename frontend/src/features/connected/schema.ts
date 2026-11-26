import type { Json, Resource, Row } from '../../api/resources.ts'
export type Choices = Partial<Record<Resource | 'usuarios', Row[]>>
export type Field = { key: string; label: string; type?: 'text' | 'number' | 'date' | 'datetime-local' | 'email' | 'textarea' | 'boolean'; optional?: boolean; relation?: Resource | 'usuarios'; options?: [string, string][]; pattern?: string; min?: number; max?: number; step?: string; hint?: string }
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
  'miembros-comision': {
    title: 'Miembros de comisión',
    singular: 'miembro',
    create: true,
    edit: true,
    fields: [
      rel('id_comision', 'Comisión', 'comisiones'),
      rel('id_usuario', 'Usuario', 'usuarios'),
      options('cargo', 'Cargo', [
        'Presidente - Decano',
        'Presidente - Docente ordinario',
        'Director de DA',
        'Director de DA - Docente ordinario',
        'Profesor de la especialidad',
        'Decano designado',
      ]),
      date('fecha_incorporacion', 'Incorporación'),
      date('fecha_termino', 'Término', true),
    ],
  },
  'asignaciones-comision': { title: 'Asignaciones de expedientes', singular: 'asignación', create: true, fields: [rel('id_postulacion','Postulación','postulaciones'), rel('id_comision','Comisión','comisiones'), date('fecha','Fecha')] },
  legajos: { title: 'Legajos', singular: 'legajo', fields: [rel('id_docente','Docente','docentes'),date('fecha_apertura','Apertura')] },
  meritos: { title: 'Méritos', singular: 'mérito', create: true, edit: true, remove: true, fields: [rel('id_legajo','Legajo','legajos'), { ...text('descripcion','Título descriptivo del mérito'), hint: 'Indica brevemente qué estás subiendo; usa el nombre del subrubro o ítem seleccionado.' }, date('fecha_merito','Fecha del mérito'), rel('tipo_documento','Tipo de documento','tipos-documento',true)] },
  documentos: { title: 'Versiones de documentos', singular: 'versión de documento', create: true, remove: true, fields: [rel('id_registro_merito','Mérito','meritos'), { ...field('numero_version','Número de versión','number'), min: 1 }, text('nombre_archivo','Nombre del archivo'), { ...text('ruta_archivo','Referencia del archivo'), hint: 'Solo metadatos/ruta (ej. documentos/archivo.pdf), sin carga binaria.' }] },
  postulaciones: { title: 'Postulaciones', singular: 'postulación', create: true, fields: [rel('id_convocatoria','Convocatoria','convocatorias'),rel('id_legajo','Legajo','legajos'),options('categoria_solicitada','Categoría solicitada',['ASOCIADO','PRINCIPAL'],true)] },
  presentaciones: { title: 'Méritos presentados', singular: 'presentación de mérito', create: true, fields: [rel('id_postulacion','Postulación','postulaciones'),rel('id_registro_merito','Mérito','meritos'),rel('id_version_doc','Versión del documento','documentos'), rel('id_sub_rubro','Subrubro (si no tiene ítems)','subrubros',true),rel('id_item','Ítem','items',true),{ ...field('cantidad_declarada','Cantidad declarada','number'), min: 1, step: '1' }] },
  evaluaciones: { title: 'Evaluaciones', singular: 'evaluación', create: true, fields: [rel('id_comision_asignada','Expediente asignado','asignaciones-comision')] },
  'evaluaciones-merito': { title: 'Puntajes de méritos', singular: 'puntaje', fields: [rel('id_evaluacion_legajo','Evaluación','evaluaciones'),rel('id_presentacion_m','Mérito presentado','presentaciones'),amount('cantidad_acreditada','Cantidad acreditada',true),amount('puntaje_calculado','Puntaje propuesto',true),amount('puntaje_asignado','Puntaje asignado',true)] },
  pruebas: { title: 'Pruebas de evaluación', singular: 'prueba', create: true, fields: [rel('id_evaluacion_legajo','Evaluación','evaluaciones'),options('denominacion','Prueba',['CLASE MAGISTRAL','ENTREVISTA PERSONAL'])] },
  'detalles-prueba': { title: 'Detalle de pruebas', singular: 'detalle', fields: [rel('id_prueba_evaluacion','Prueba','pruebas'),text('denominacion','Denominación'),amount('puntaje','Puntaje',true)] },
  ajustes: { title: 'Historial de ajustes', singular: 'ajuste', fields: [amount('puntaje_anterior','Puntaje anterior'),amount('puntaje_nuevo','Puntaje nuevo'),text('justificacion','Justificación')] },
  validaciones: { title: 'Validación documental', singular: 'validación', create: true, edit: true, fields: [rel('id_presentacion_m','Mérito presentado','presentaciones'),{ key: 'decision', label: 'Decisión', type: 'boolean', optional: true, options: [['true','Conforme'],['false','No conforme']] }] },
  observaciones: { title: 'Observaciones', singular: 'observación', create: true, edit: true, fields: [rel('id_validacion','Validación','validaciones'),field('justificacion','Justificación','textarea'),stamp('fecha_limite','Fecha límite',true),flag('estado','Resuelta')] },
  subsanaciones: { title: 'Subsanaciones', singular: 'subsanación', create: true, fields: [rel('id_observacion_documental','Observación','observaciones'),rel('id_version_documento','Nueva versión','documentos'),field('descripcion_respuesta','Respuesta','textarea')] },
  informes: { title: 'Informes', singular: 'informe', fields: [rel('id_evaluacion_legajo','Evaluación','evaluaciones'),field('numero','Número','number'),field('version','Versión','number'),flag('estado_publicacion','Publicado'),stamp('fecha_emision','Emisión',true)] },
  reclamos: { title: 'Reclamos', singular: 'reclamo', create: true, fields: [rel('id_informe_evaluacion','Informe','informes'),field('argumento','Observaciones','textarea'),text('evidencias','Pruebas adjuntas',true),stamp('fecha_reclamo','Fecha de reclamo',true)] },
}
export function rowLabel(row: Row): string {
  if ('codigo_facultad' in row || ('id_facultad' in row && 'nombre' in row) || ('nombre' in row && Object.keys(row).length <= 3)) {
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
  if ('id_postulacion' in row && 'id_comision' in row) {
    return `Expediente asignado · #${row.id}`
  }
  if ('id_docente' in row && 'fecha_apertura' in row) {
    return `Legajo · #${row.id}`
  }
  if ('id_legajo' in row && 'fecha_merito' in row) {
    return String(row.descripcion || `Mérito · #${row.id}`)
  }
  if ('nombre_archivo' in row && 'numero_version' in row) {
    return `${String(row.nombre_archivo)} (v${String(row.numero_version)})`
  }
  if ('id_convocatoria' in row && 'id_legajo' in row) {
    return row.categoria_solicitada ? `Postulación a ${String(row.categoria_solicitada)} · #${row.id}` : `Postulación de ratificación · #${row.id}`
  }
  if ('id_version_doc' in row && 'cantidad_declarada' in row) {
    return `Mérito presentado · #${row.id}`
  }
  if ('id_comision_asignada' in row) {
    return `Evaluación · #${row.id}`
  }
  if ('id_evaluacion_legajo' in row && 'id_presentacion_m' in row) {
    return `Calificación de mérito · #${row.id}`
  }
  if ('id_evaluacion_legajo' in row && 'numero' in row && 'version' in row) {
    return `Informe N.° ${String(row.numero)} (v${String(row.version)})`
  }
  if ('id_evaluacion_legajo' in row && 'denominacion' in row) {
    return String(row.denominacion)
  }
  if ('id_prueba_evaluacion' in row && 'denominacion' in row) {
    return String(row.denominacion)
  }
  if ('puntaje_anterior' in row && 'puntaje_nuevo' in row) {
    return `Ajuste de puntaje · #${row.id}`
  }
  if ('id_presentacion_m' in row && 'decision' in row) {
    return `Validación documental · #${row.id}`
  }
  if ('id_validacion' in row && 'justificacion' in row) {
    return String(row.justificacion || `Observación · #${row.id}`)
  }
  if ('id_observacion_documental' in row && 'id_version_documento' in row) {
    return `Subsanación · #${row.id}`
  }
  if (row.nombres) {
    return `${String(row.nombres)} ${String(row.apellidos ?? '')}`.trim()
  }
  const name = row.nombre ?? row.descripcion ?? row.denominacion ?? row.resolucion ?? row.num_resolucion ?? row.nombre_archivo ?? row.justificacion ?? row.descripcion_respuesta
  return name ? String(name) : `Registro · #${row.id}`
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
  if (resource === 'postulaciones') {
    if (row.estado != null) return ['Recibida', 'Aceptada', 'Rechazada'][Number(row.estado)]
    return row.categoria_solicitada ? `Promoción (${String(row.categoria_solicitada)})` : 'Ratificación'
  }
  const states: Partial<Record<Resource, string[]>> = {
    convocatorias: ['Abierta', 'Cerrada', 'Anulada'],
    presentaciones: ['Aceptada', 'Observada', 'Rechazada'],
    evaluaciones: ['Pendiente', 'Emitida', 'Con reclamo'],
  }
  if (states[resource]) return row.estado == null ? undefined : states[resource]![Number(row.estado)]
  if (resource === 'validaciones') return row.decision === true ? 'Conforme' : row.decision === false ? 'No conforme' : 'Pendiente de revisión'
  if (resource === 'subsanaciones') return row.estado_revision ? 'Aprobada' : 'Pendiente de revisión'
  if (resource === 'observaciones') return row.estado ? 'Subsanada' : 'Pendiente de subsanar'
  if (resource === 'informes') return row.estado_publicacion ? 'Publicado' : 'Pendiente de publicar'
  return undefined
}

/** Evita incorporar o asignar un evaluador a una comisión donde él mismo postula. */
export function commissionConflictError(
  resource: Resource,
  draft: Record<string, string>,
  choices: Choices,
  editing = false,
  todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' }),
): string | null {
  if (resource === 'miembros-comision') {
    const endDate = draft.fecha_termino?.trim() ?? ''
    if (editing && endDate && endDate <= todayIso) return null
    const comision = choices.comisiones?.find(c => Number(c.id) === Number(draft.id_comision))
    const usuario = choices.usuarios?.find(u => Number(u.id) === Number(draft.id_usuario))
    const docenteId = usuario?.docente_id != null ? Number(usuario.docente_id) : null
    if (!comision || docenteId == null) return null
    const conflicts = (choices.postulaciones ?? []).some(p => {
      if (Number(p.id_convocatoria) !== Number(comision.id_convocatoria)) return false
      const legajo = choices.legajos?.find(l => Number(l.id) === Number(p.id_legajo))
      return legajo != null && Number(legajo.id_docente) === docenteId
    })
    return conflicts
      ? 'Conflicto de interés: el usuario seleccionado corresponde a un docente que postula en esta convocatoria y no puede integrar su comisión evaluadora.'
      : null
  }
  if (resource === 'asignaciones-comision') {
    const postulacion = choices.postulaciones?.find(p => Number(p.id) === Number(draft.id_postulacion))
    const legajo = postulacion ? choices.legajos?.find(l => Number(l.id) === Number(postulacion.id_legajo)) : undefined
    const docente = legajo ? choices.docentes?.find(d => Number(d.id) === Number(legajo.id_docente)) : undefined
    const docenteId = legajo?.id_docente != null ? Number(legajo.id_docente) : null
    const comisionId = Number(draft.id_comision)
    if (docenteId == null || !comisionId) return null
    const comision = choices.comisiones?.find(c => Number(c.id) === comisionId)
    if (docente?.id_departamento != null && comision?.id_departamento != null && Number(docente.id_departamento) !== Number(comision.id_departamento)) {
      return 'El departamento académico del docente postulante no coincide con el departamento de la comisión evaluadora.'
    }
    const conflicts = (choices['miembros-comision'] ?? []).some(m => {
      if (Number(m.id_comision) !== comisionId) return false
      if (m.fecha_termino && String(m.fecha_termino) <= todayIso) return false
      const usuario = choices.usuarios?.find(u => Number(u.id) === Number(m.id_usuario))
      return usuario?.docente_id != null && Number(usuario.docente_id) === docenteId
    })
    return conflicts
      ? 'Conflicto de interés: el docente postulante integra esta comisión evaluadora y no puede ser asignado a ella.'
      : null
  }
  return null
}

/** Ordena convocatorias de la más reciente a la más antigua por fecha_apertura (desempate por id). */
export function sortConvocatoriasDesc(rows: Row[]): Row[] {
  return [...rows].sort((a, b) => {
    const timeA = a.fecha_apertura ? new Date(String(a.fecha_apertura)).getTime() : 0
    const timeB = b.fecha_apertura ? new Date(String(b.fecha_apertura)).getTime() : 0
    const safeA = Number.isNaN(timeA) ? 0 : timeA
    const safeB = Number.isNaN(timeB) ? 0 : timeB
    if (safeB !== safeA) return safeB - safeA
    return Number(b.id) - Number(a.id)
  })
}

/** Ordena comisiones de la más reciente a la más antigua por fecha_instalacion (respaldo: fecha_apertura) e id. */
export function sortComisionesDesc(rows: Row[], convocatorias?: Row[]): Row[] {
  const convById = new Map((convocatorias ?? []).map(c => [Number(c.id), c]))
  return [...rows].sort((a, b) => {
    const rawA = a.fecha_instalacion ?? convById.get(Number(a.id_convocatoria))?.fecha_apertura
    const rawB = b.fecha_instalacion ?? convById.get(Number(b.id_convocatoria))?.fecha_apertura
    const timeA = rawA ? new Date(String(rawA)).getTime() : 0
    const timeB = rawB ? new Date(String(rawB)).getTime() : 0
    const safeA = Number.isNaN(timeA) ? 0 : timeA
    const safeB = Number.isNaN(timeB) ? 0 : timeB
    if (safeB !== safeA) return safeB - safeA
    return Number(b.id) - Number(a.id)
  })
}
