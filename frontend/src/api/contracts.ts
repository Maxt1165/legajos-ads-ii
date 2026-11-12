// Contratos de transporte derivados de backend/src/entities y handlers.
export interface RegistroActividad {
  id: string
  fecha_hora: string
  usuario_id: string
  usuario_nombre: string
  operacion: string
  objeto_afectado: string
  objeto_id: string | null
}
export interface ComisionEvaluadora {
  id: string
  convocatoria_id: string
  departamento_id: string
  estado: string
  creado_en: string
}
export interface MiembroComision {
  id: string
  comision_id: string
  usuario_id: string
  docente_id: string | null
  activo: boolean
}
export interface NuevaComision {
  convocatoria_id: string
  departamento_id: string
}
export interface NuevoMiembro {
  usuario_id: string
  docente_id: string | null
}
export interface Convocatoria {
  id: string
  codigo: string
  facultad_id: string
  facultad: string
  tipo_proceso: string
  fecha_apertura: string
  fecha_cierre: string
  numero_resolucion_autorizacion: string
  estado: string
  tabla_id: string
  tabla: string
}
export interface NuevaConvocatoria {
  codigo: string
  facultad_id: string
  tipo_proceso: string
  fecha_apertura: string
  fecha_cierre: string
  numero_resolucion_autorizacion: string
  tabla_id: string
}
export interface Facultad {
  id: string
  codigo: string
  nombre: string
}
export interface CriterioCalificacion {
  id: string
  item_id: string
  descripcion: string
  puntaje_unidad: number
  unidad_medida: string
  limite_aplicable: number | null
  bonificacion_por_unidad: number | null
  condicion_aplicacion: string | null
  regla_exclusion: string | null
  regla_bonificacion: string | null
}
export interface CriterioEntrada {
  item_id: string
  descripcion: string
  puntaje_unidad: number
  unidad_medida: string
  limite_aplicable: number | null
  bonificacion_por_unidad: number | null
  condicion_aplicacion: string | null
  regla_exclusion: string | null
  regla_bonificacion: string | null
}
export interface CriterioActualizar {
  item_id: string | null
  descripcion: string | null
  puntaje_unidad: number | null
  unidad_medida: string | null
  limite_aplicable: number | null | null
  bonificacion_por_unidad: number | null | null
  condicion_aplicacion: string | null | null
  regla_exclusion: string | null | null
  regla_bonificacion: string | null | null
}
export interface Docente {
  id: string
  nombres_apellidos: string
  categoria: string
  modalidad: string
  regimen_dedicacion: string
  fecha_nombramiento: string
  departamento: string
}
export interface VersionDocumento {
  id: string
  merito_id: string
  nombre_archivo: string
  content_type: string
  contenido_base64: string
  version: number
  fecha_subida: string
}
export interface NuevoDocumento {
  merito_id: string
  nombre_archivo: string
  content_type: string
  contenido_base64: string
  version: number
}
export interface Evaluacion {
  id: string
  legajo_id: string
  comision_id: string | null
  estado: string
  total_puntaje: number | null
  evaluado_en: string | null
  acta_url: string | null
  creado_en: string
  actualizado_en: string
}
export interface PuntajeRubro {
  id: string
  evaluacion_id: string
  rubro: number
  puntaje: number
  observaciones: string
}
export interface NuevaEvaluacion {
  legajo_id: string
  comision_id: string | null
}
export interface PuntajeEntrada {
  rubro: number
  puntaje: number
  observaciones: string
}
export interface Item {
  id: string
  rubro_id: string | null
  padre_id: string | null
  codigo: string
  denominacion: string
  orden: number
  puntaje_maximo: number | null
  permite_registro: boolean
  modo_acumulacion: string
  documentacion_requerida: string
  datos_requeridos: string
  instrucciones: string
}
export interface ItemEntrada {
  rubro_id: string | null
  padre_id: string | null
  codigo: string
  denominacion: string
  orden: number
  puntaje_maximo: number | null
  permite_registro: boolean
  modo_acumulacion: string
  documentacion_requerida: string
  datos_requeridos: string
  instrucciones: string
}
export interface ItemActualizar {
  rubro_id: string | null | null
  padre_id: string | null | null
  codigo: string | null
  denominacion: string | null
  orden: number | null
  puntaje_maximo: number | null | null
  permite_registro: boolean | null
  modo_acumulacion: string | null
  documentacion_requerida: string | null
  datos_requeridos: string | null
  instrucciones: string | null
}
export interface LegajoDocente {
  id: string
  docente_id: string
  convocatoria_id: string
  estado: string
  presentado_en: string | null
  creado_en: string
  actualizado_en: string
}
export interface NuevaLegajo {
  docente_id: string
  convocatoria_id: string
}
export interface CambioEstadoLegajo {
  estado: string
}
export interface RegistroMerito {
  id: string
  legajo_id: string
  rubro: number
  item_id: string | null
  subitem: string
  descripcion: string
  fecha: string
  institucion: string
  cantidad: string
  creado_en: string
}
export interface NuevoMerito {
  legajo_id: string
  rubro: number
  item_id: string | null
  subitem: string
  descripcion: string
  fecha: string
  institucion: string
  cantidad: string
}
export interface MeritoActualizar {
  rubro: number | null
  item_id: string | null | null
  subitem: string | null
  descripcion: string | null
  fecha: string | null
  institucion: string | null
  cantidad: string | null
}
export interface ResultadoLegajo {
  legajo_id: string
  docente_id: string
  convocatoria_id: string
  codigo_convocatoria: string
  estado_legajo: string
  estado_evaluacion: string | null
  total_puntaje: number | null
  puntajes_por_rubro: (PuntajeRubroResultado)[]
  evaluado_en: string | null
}
export interface PuntajeRubroResultado {
  rubro: number
  puntaje: number
  observaciones: string
}
export interface FiltroResultado {
  docente_id: string | null
  convocatoria_id: string | null
}
export interface Rol {
  id: string
  nombre: string
}
export interface UsuarioAutenticado {
  usuario_id: string
  nombre: string
  rol_activo: string
  roles: (string)[]
}
export interface TablaCalificaciones {
  id: string
  version: string
  vigencia_desde: string
  vigencia_hasta: string
  puntaje_minimo: number
  estado: string
}
export interface Rubro {
  id: string
  tabla_id: string
  numero: number
  nombre: string
  puntaje_maximo: number
  instrucciones: string
}
export interface Usuario {
  id: string
  nombre: string
  correo_institucional: string
  activo: boolean
  docente_id: string | null
  roles: (string)[]
}
export interface Validacion {
  id: string
  documento_id: string
  evaluacion_id: string | null
  veredicto: string
  justificacion: string
  version_id: string | null
  creado_en: string
}
export interface Observacion {
  id: string
  legajo_id: string
  rubro: number
  detalle: string
  fecha_limite: string | null
  corregido: boolean
  corregido_en: string | null
}
export interface NuevaValidacion {
  documento_id: string
  evaluacion_id: string | null
  veredicto: string
  justificacion: string
  version_id: string | null
}
export interface NuevaObservacion {
  legajo_id: string
  rubro: number
  detalle: string
  fecha_limite: string | null
}
export interface CorregirObservacion {
  corregido: boolean
}
export interface FiltroUsuarios {
  q: string | null
  rol: string | null
}
export interface UsuarioEntrada {
  nombre: string
  correo_institucional: string
  password: string | null
  roles: (string)[]
  activo: boolean
  docente_id: string | null
}
export interface DetalleTabla { tabla: TablaCalificaciones; rubros: Rubro[] }
export interface LoginResponse { usuario: { id: string; nombre: string }; rol_activo: string; roles: string[] }
