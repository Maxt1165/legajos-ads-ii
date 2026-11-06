use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct Validacion {
    pub id: Uuid,
    pub documento_id: Uuid,
    pub evaluacion_id: Option<Uuid>,
    pub veredicto: String,
    pub justificacion: String,
    pub version_id: Option<Uuid>,
    pub creado_en: DateTime<Utc>,
}

#[derive(Debug, Serialize, FromRow)]
pub struct Observacion {
    pub id: Uuid,
    pub legajo_id: Uuid,
    pub rubro: i16,
    pub detalle: String,
    pub fecha_limite: Option<chrono::NaiveDate>,
    pub corregido: bool,
    pub corregido_en: Option<DateTime<Utc>>,
}

/// Cuerpo de POST /api/validaciones
#[derive(Debug, Deserialize)]
pub struct NuevaValidacion {
    pub documento_id: Uuid,
    pub evaluacion_id: Option<Uuid>,
    pub veredicto: String,
    pub justificacion: String,
    #[serde(default)]
    pub version_id: Option<Uuid>,
}

/// Cuerpo de POST /api/observaciones
#[derive(Debug, Deserialize)]
pub struct NuevaObservacion {
    pub legajo_id: Uuid,
    pub rubro: i16,
    pub detalle: String,
    #[serde(default)]
    pub fecha_limite: Option<chrono::NaiveDate>,
}

/// Cuerpo de PUT /api/observaciones/{id}/corregir
#[derive(Debug, Deserialize)]
pub struct CorregirObservacion {
    pub corregido: bool,
}
