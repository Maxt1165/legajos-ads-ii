use chrono::{DateTime, Utc};
use serde::Serialize;
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct RegistroActividad {
    pub id: Uuid,
    pub fecha_hora: DateTime<Utc>,
    pub usuario_id: Uuid,
    pub usuario_nombre: String,
    pub operacion: String,
    pub objeto_afectado: String,
    pub objeto_id: Option<Uuid>,
}
