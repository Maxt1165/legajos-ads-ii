//! Fila de `app.pruebaevaluaciondetalle`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct PruebaEvaluacionDetalle {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idsubrubro")]
    pub id_sub_rubro: Option<i16>,
    #[sqlx(rename = "iditem")]
    pub id_item: Option<i16>,
    #[sqlx(rename = "idpruebaevaluacion")]
    pub id_prueba_evaluacion: i32,
    #[sqlx(rename = "denominacion")]
    pub denominacion: String,
    #[sqlx(rename = "puntaje")]
    pub puntaje: Option<rust_decimal::Decimal>,
    #[sqlx(rename = "fecharegistro")]
    pub fecha_registro: Option<chrono::DateTime<chrono::Utc>>,
}
