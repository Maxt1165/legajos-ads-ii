use serde::Serialize;
use sqlx::FromRow;

pub const DOCENTE: &str = "Docente";
pub const COMISION: &str = "Comisión de Evaluación";
pub const ADMINISTRADOR: &str = "Administrador";
pub const ROLES_VALIDOS: [&str; 3] = [DOCENTE, COMISION, ADMINISTRADOR];

/// Modelo BD: app.Rol (id SMALLINT, nombre, descripcion, activo).
#[derive(Debug, Serialize, FromRow)]
pub struct Rol {
    pub id: i16,
    pub nombre: String,
}
