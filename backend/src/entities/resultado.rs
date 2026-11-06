use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct ResultadoLegajo {
    pub legajo_id: Uuid,
    pub docente_id: Uuid,
    pub convocatoria_id: Uuid,
    pub codigo_convocatoria: String,
    pub estado_legajo: String,
    pub estado_evaluacion: Option<String>,
    pub total_puntaje: Option<f64>,
    #[sqlx(skip)]
    pub puntajes_por_rubro: Vec<PuntajeRubroResultado>,
    pub evaluado_en: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize, FromRow)]
pub struct PuntajeRubroResultado {
    pub rubro: i16,
    pub puntaje: f64,
    pub observaciones: String,
}

/// Filtro para consulta de resultados
#[derive(Debug, Deserialize)]
pub struct FiltroResultado {
    #[serde(default)]
    pub docente_id: Option<Uuid>,
    #[serde(default)]
    pub convocatoria_id: Option<Uuid>,
}
