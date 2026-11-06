use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct CriterioCalificacion {
    pub id: Uuid,
    pub item_id: Uuid,
    pub descripcion: String,
    pub puntaje_unidad: f64,
    pub unidad_medida: String,
    pub limite_aplicable: Option<f64>,
    pub bonificacion_por_unidad: Option<f64>,
    pub condicion_aplicacion: Option<String>,
    pub regla_exclusion: Option<String>,
    pub regla_bonificacion: Option<String>,
}

/// Cuerpo de POST /api/criterios-calificacion y PUT /api/criterios-calificacion/{id}
#[derive(Debug, Deserialize)]
pub struct CriterioEntrada {
    pub item_id: Uuid,
    pub descripcion: String,
    #[serde(default = "cero_puntaje")]
    pub puntaje_unidad: f64,
    #[serde(default = "unidad_default")]
    pub unidad_medida: String,
    pub limite_aplicable: Option<f64>,
    pub bonificacion_por_unidad: Option<f64>,
    pub condicion_aplicacion: Option<String>,
    pub regla_exclusion: Option<String>,
    pub regla_bonificacion: Option<String>,
}

fn cero_puntaje() -> f64 {
    0.0
}

fn unidad_default() -> String {
    "unidad".to_string()
}

/// Cuerpo de PATCH /api/criterios-calificacion/{id}
#[derive(Debug, Deserialize)]
pub struct CriterioActualizar {
    pub item_id: Option<Uuid>,
    pub descripcion: Option<String>,
    pub puntaje_unidad: Option<f64>,
    pub unidad_medida: Option<String>,
    pub limite_aplicable: Option<Option<f64>>,
    pub bonificacion_por_unidad: Option<Option<f64>>,
    pub condicion_aplicacion: Option<Option<String>>,
    pub regla_exclusion: Option<Option<String>>,
    pub regla_bonificacion: Option<Option<String>>,
}
