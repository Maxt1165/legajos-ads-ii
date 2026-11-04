use serde::Serialize;
use sqlx::FromRow;
use uuid::Uuid;

pub const DOCENTE: &str = "Docente";
pub const COMISION: &str = "Comisión de Evaluación";
pub const ADMINISTRADOR: &str = "Administrador";
pub const ROLES_VALIDOS: [&str; 3] = [DOCENTE, COMISION, ADMINISTRADOR];

#[derive(Debug, Serialize, FromRow)]
pub struct Rol {
    pub id: Uuid,
    pub nombre: String,
}
