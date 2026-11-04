use chrono::NaiveDate;
use serde::Serialize;
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct Docente {
    pub id: Uuid,
    pub nombres_apellidos: String,
    pub categoria: String,
    pub modalidad: String,
    pub regimen_dedicacion: String,
    pub fecha_nombramiento: NaiveDate,
    pub departamento: String,
}
