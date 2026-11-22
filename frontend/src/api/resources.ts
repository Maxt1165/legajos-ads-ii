/** Contratos del esquema app; los identificadores son numéricos. */
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json }
export type Row = { id: number; [key: string]: Json }
export const resources = ['docentes', 'facultades', 'departamentos', 'tipos-documento', 'tablas', 'rubros', 'subrubros', 'items', 'convocatorias', 'comisiones', 'miembros-comision', 'asignaciones-comision', 'legajos', 'meritos', 'documentos', 'postulaciones', 'presentaciones', 'evaluaciones', 'evaluaciones-merito', 'pruebas', 'detalles-prueba', 'ajustes', 'validaciones', 'observaciones', 'subsanaciones', 'informes', 'reclamos'] as const
export type Resource = typeof resources[number]
export type Filters = Record<string, string | number | undefined>
export interface Item extends Row { id_sub_rubro: number; descripcion: string; puntaje_por_unidad: number }
export interface Subrubro extends Row { id_rubro: number; descripcion: string; items: Item[] }
export interface Rubro extends Row { numero: number; denominacion: string; subrubros: Subrubro[] }
export interface Catalogo { tabla: Row; rubros: Rubro[] }
export interface DecisionMerito { idPresentacion: number; cantidadAcreditada?: number; aceptar?: boolean; puntajeAsignado?: number; justificacion?: string }
export interface DecisionPrueba { idPrueba: number; idItem?: number; idSubRubro?: number; puntaje: number; justificacion?: string }
export interface Decisiones { meritos?: DecisionMerito[]; pruebas?: DecisionPrueba[] }
export interface Cierre { numero: number; recomendacion: string; contenido: { [key: string]: Json }; publicar: boolean }
