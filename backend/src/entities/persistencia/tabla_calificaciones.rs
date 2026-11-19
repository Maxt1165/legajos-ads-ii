//! Fila de `app.tablacalificaciones`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct TablaCalificaciones {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "resolucion")]
    pub resolucion: String,
    #[sqlx(rename = "fechaenvigencia")]
    pub fecha_en_vigencia: chrono::NaiveDate,
    #[sqlx(rename = "fechacese")]
    pub fecha_cese: Option<chrono::NaiveDate>,
    #[sqlx(rename = "activa")]
    pub activa: bool,
    #[sqlx(rename = "puntajeminimo")]
    pub puntaje_minimo: rust_decimal::Decimal,
}
