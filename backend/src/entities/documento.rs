use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct VersionDocumento {
    pub id: Uuid,
    pub merito_id: Uuid,
    pub nombre_archivo: String,
    pub content_type: String,
    pub contenido_base64: String,
    pub version: i32,
    pub fecha_subida: DateTime<Utc>,
}

/// Cuerpo de POST /api/documentos (subida de archivo)
#[derive(Debug, Deserialize)]
pub struct NuevoDocumento {
    pub merito_id: Uuid,
    pub nombre_archivo: String,
    pub content_type: String,
    pub contenido_base64: String,
    #[serde(default = "uno")]
    pub version: i32,
}

fn uno() -> i32 {
    1
}
