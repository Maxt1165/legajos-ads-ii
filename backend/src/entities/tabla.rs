use chrono::NaiveDate;
use serde::Serialize;
use sqlx::FromRow;
use uuid::Uuid;

// Los puntajes son NUMERIC en la BD; en las consultas se castean a float8 (f64).
// Cuando se implemente el motor de cálculo conviene pasar a rust_decimal (sin redondeos).

#[derive(Debug, Serialize, FromRow)]
pub struct TablaCalificaciones {
    pub id: Uuid,
    pub version: String,
    pub vigencia_desde: NaiveDate,
    pub vigencia_hasta: NaiveDate,
    pub puntaje_minimo: f64,
    pub estado: String,
}

#[derive(Debug, Serialize, FromRow)]
pub struct Rubro {
    pub id: Uuid,
    pub tabla_id: Uuid,
    pub numero: i16,
    pub nombre: String,
    pub puntaje_maximo: f64,
    pub instrucciones: String,
}
