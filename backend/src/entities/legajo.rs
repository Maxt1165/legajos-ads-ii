use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct LegajoDocente {
    pub id: Uuid,
    pub docente_id: Uuid,
    pub convocatoria_id: Uuid,
    pub estado: String,
    pub presentado_en: Option<DateTime<Utc>>,
    pub creado_en: DateTime<Utc>,
    pub actualizado_en: DateTime<Utc>,
}

/// Cuerpo de POST /api/legajos
#[derive(Debug, Deserialize)]
pub struct NuevaLegajo {
    pub docente_id: Uuid,
    pub convocatoria_id: Uuid,
}

/// Cuerpo de PATCH /api/legajos/{id}/estado
#[derive(Debug, Deserialize)]
pub struct CambioEstadoLegajo {
    pub estado: String,
}
