use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct Evaluacion {
    pub id: Uuid,
    pub legajo_id: Uuid,
    pub comision_id: Option<Uuid>,
    pub estado: String,
    pub total_puntaje: Option<f64>,
    pub evaluado_en: Option<DateTime<Utc>>,
    pub acta_url: Option<String>,
    pub creado_en: DateTime<Utc>,
    pub actualizado_en: DateTime<Utc>,
}

#[derive(Debug, Serialize, FromRow)]
pub struct PuntajeRubro {
    pub id: Uuid,
    pub evaluacion_id: Uuid,
    pub rubro: i16,
    pub puntaje: f64,
    pub observaciones: String,
}

/// Cuerpo de POST /api/evaluaciones
#[derive(Debug, Deserialize)]
pub struct NuevaEvaluacion {
    pub legajo_id: Uuid,
    pub comision_id: Option<Uuid>,
}

/// Cuerpo de PUT /api/evaluaciones/{id}/puntaje
#[derive(Debug, Deserialize)]
pub struct PuntajeEntrada {
    pub rubro: i16,
    pub puntaje: f64,
    #[serde(default)]
    pub observaciones: String,
}

/// Cuerpo de PUT /api/evaluaciones/{id}/estado
#[derive(Debug, Deserialize)]
pub enum EstadoEvaluacion {
    Completa,
    EnActa,
}
