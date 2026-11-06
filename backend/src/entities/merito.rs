use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct RegistroMerito {
    pub id: Uuid,
    pub legajo_id: Uuid,
    pub rubro: i16,
    pub item_id: Option<Uuid>,
    pub subitem: String,
    pub descripcion: String,
    pub fecha: NaiveDate,
    pub institucion: String,
    pub cantidad: String,
    pub creado_en: chrono::DateTime<chrono::Utc>,
}

/// Cuerpo de POST /api/meritos
#[derive(Debug, Deserialize)]
pub struct NuevoMerito {
    pub legajo_id: Uuid,
    pub rubro: i16,
    #[serde(default)]
    pub item_id: Option<Uuid>,
    pub subitem: String,
    #[serde(default)]
    pub descripcion: String,
    pub fecha: NaiveDate,
    #[serde(default)]
    pub institucion: String,
    #[serde(default = "uno")]
    pub cantidad: String,
}

/// Cuerpo de PUT /api/meritos/{id}
#[derive(Debug, Deserialize)]
pub struct MeritoActualizar {
    pub rubro: Option<i16>,
    #[serde(default)]
    pub item_id: Option<Option<Uuid>>,
    pub subitem: Option<String>,
    #[serde(default)]
    pub descripcion: Option<String>,
    pub fecha: Option<NaiveDate>,
    #[serde(default)]
    pub institucion: Option<String>,
    pub cantidad: Option<String>,
}

fn uno() -> String {
    "1".to_string()
}
