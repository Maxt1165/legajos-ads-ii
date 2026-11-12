use chrono::NaiveDate;
use serde::Serialize;
use sqlx::FromRow;

/// Modelo BD: app.Docente (el enum Categoria se convierte a text en el SELECT).
#[derive(Debug, Serialize, FromRow)]
pub struct Docente {
    pub id: i32,
    pub nombres: String,
    pub apellidos: String,
    /// 'AUXILIAR' | 'ASOCIADO' | 'PRINCIPAL'
    pub categoria: String,
    pub dni: String,
    pub modalidad: String,
    pub regimen: Option<String>,
    pub fecha_nombramiento: NaiveDate,
    pub departamento: String,
    pub correo_institucional: String,
}
