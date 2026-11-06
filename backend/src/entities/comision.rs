use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct ComisionEvaluadora {
    pub id: Uuid,
    pub convocatoria_id: Uuid,
    pub departamento_id: Uuid,
    pub estado: String,
    pub creado_en: DateTime<Utc>,
}

#[derive(Debug, Serialize, FromRow)]
pub struct MiembroComision {
    pub id: Uuid,
    pub comision_id: Uuid,
    pub usuario_id: Uuid,
    pub docente_id: Option<Uuid>,
    pub activo: bool,
}

/// Cuerpo de POST /api/comisiones
#[derive(Debug, Deserialize)]
pub struct NuevaComision {
    pub convocatoria_id: Uuid,
    pub departamento_id: Uuid,
}

/// Cuerpo de POST /api/comisiones/{id}/miembros
#[derive(Debug, Deserialize)]
pub struct NuevoMiembro {
    pub usuario_id: Uuid,
    #[serde(default)]
    pub docente_id: Option<Uuid>,
}
