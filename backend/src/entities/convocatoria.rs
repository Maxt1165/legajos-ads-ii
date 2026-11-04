use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, FromRow)]
pub struct Convocatoria {
    pub id: Uuid,
    pub codigo: String,
    pub facultad_id: Uuid,
    pub facultad: String,
    pub tipo_proceso: String,
    pub fecha_apertura: NaiveDate,
    pub fecha_cierre: NaiveDate,
    pub numero_resolucion_autorizacion: String,
    pub estado: String,
    pub tabla_id: Uuid,
    pub tabla: String,
}

/// Cuerpo de POST /api/admin/convocatorias
#[derive(Debug, Deserialize)]
pub struct NuevaConvocatoria {
    pub codigo: String,
    pub facultad_id: Uuid,
    pub tipo_proceso: String,
    pub fecha_apertura: NaiveDate,
    pub fecha_cierre: NaiveDate,
    pub numero_resolucion_autorizacion: String,
    pub tabla_id: Uuid,
}

#[derive(Debug, Serialize, FromRow)]
pub struct Facultad {
    pub id: Uuid,
    pub codigo: String,
    pub nombre: String,
}
