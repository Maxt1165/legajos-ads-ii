//! Fila de `app.evaluacionprueba`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct EvaluacionPrueba {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idevaluacionlegajo")]
    pub id_evaluacion_legajo: i32,
    #[sqlx(rename = "denominacion")]
    pub denominacion: String,
    #[sqlx(rename = "puntajetotal")]
    pub puntaje_total: Option<rust_decimal::Decimal>,
    #[sqlx(rename = "fechaevaluacion")]
    pub fecha_evaluacion: Option<chrono::DateTime<chrono::Utc>>,
}
