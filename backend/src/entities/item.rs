use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct Item {
    pub id: Uuid,
    pub rubro_id: Option<Uuid>,
    pub padre_id: Option<Uuid>,
    pub codigo: String,
    pub denominacion: String,
    pub orden: i16,
    pub puntaje_maximo: Option<f64>,
    pub permite_registro: bool,
    pub modo_acumulacion: String,
    pub documentacion_requerida: String,
    pub datos_requeridos: String,
    pub instrucciones: String,
}

/// Cuerpo de POST /api/items y PUT /api/items/{id}
#[derive(Debug, Deserialize)]
pub struct ItemEntrada {
    pub rubro_id: Option<Uuid>,
    pub padre_id: Option<Uuid>,
    pub codigo: String,
    pub denominacion: String,
    #[serde(default = "cero")]
    pub orden: i16,
    pub puntaje_maximo: Option<f64>,
    #[serde(default = "verdadero")]
    pub permite_registro: bool,
    #[serde(default = "modo_suma")]
    pub modo_acumulacion: String,
    #[serde(default)]
    pub documentacion_requerida: String,
    #[serde(default)]
    pub datos_requeridos: String,
    #[serde(default)]
    pub instrucciones: String,
}

fn cero() -> i16 {
    0
}

fn verdadero() -> bool {
    true
}

fn modo_suma() -> String {
    "SUMA".to_string()
}

/// Cuerpo de PATCH /api/items/{id}
#[derive(Debug, Deserialize)]
pub struct ItemActualizar {
    pub rubro_id: Option<Option<Uuid>>,
    pub padre_id: Option<Option<Uuid>>,
    pub codigo: Option<String>,
    pub denominacion: Option<String>,
    pub orden: Option<i16>,
    pub puntaje_maximo: Option<Option<f64>>,
    pub permite_registro: Option<bool>,
    pub modo_acumulacion: Option<String>,
    pub documentacion_requerida: Option<String>,
    pub datos_requeridos: Option<String>,
    pub instrucciones: Option<String>,
}
