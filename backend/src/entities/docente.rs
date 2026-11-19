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
    pub abreviatura_departamento: String,
    pub correo_institucional: String,
}

// Responsable: Esteban | Agente: OpenCode | Modelo: GLM-5.3-Flash Free | Fecha: 2026-11-17 09:47:35-05:00
