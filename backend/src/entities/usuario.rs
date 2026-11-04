use serde::Serialize;
use sqlx::FromRow;
use uuid::Uuid;

/// Usuario tal como lo ve la API (nunca incluye el hash de la contraseña).
#[derive(Debug, Serialize, FromRow)]
pub struct Usuario {
    pub id: Uuid,
    pub nombre: String,
    pub correo_institucional: String,
    pub activo: bool,
    pub docente_id: Option<Uuid>,
    pub roles: Vec<String>,
}
