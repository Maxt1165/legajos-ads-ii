//! Entidades de persistencia del esquema actual. Los DTO públicos existentes se mantienen aparte.
pub mod rol;
pub mod permiso;
pub mod rol_permiso;
pub mod facultad;
pub mod departamento_academico;
pub mod docente;
pub mod usuario;
pub mod sesion_usuario;
pub mod legajo;
pub mod tipo_documento;
pub mod registro_merito;
pub mod version_documento;
pub mod auditoria;
pub mod tabla_calificaciones;
pub mod convocatoria;
pub mod postulacion;
pub mod comision_evaluadora;
pub mod asignacion_comision;
pub mod miembro_comision;
pub mod rubro;
pub mod sub_rubro;
pub mod item;
pub mod evaluacion_legajo;
pub mod presentacion_merito;
pub mod evaluacion_merito;
pub mod informe_evaluacion;
pub mod evaluacion_prueba;
pub mod prueba_evaluacion_detalle;
pub mod ajuste_puntaje;
pub mod validacion_documento;
pub mod observacion_documental;
pub mod subsanacion;
pub mod control_reglas_implementacion;

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize, sqlx::Type)]
#[sqlx(type_name = "app.categoria", rename_all = "UPPERCASE")]
#[serde(rename_all = "UPPERCASE")]
pub enum Categoria { Auxiliar, Asociado, Principal }
