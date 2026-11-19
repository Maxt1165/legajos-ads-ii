//! Fila de `app.evaluacionmerito`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct EvaluacionMerito {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idevaluacionlegajo")]
    pub id_evaluacion_legajo: i32,
    #[sqlx(rename = "idpresentacionm")]
    pub id_presentacion_m: i32,
    #[sqlx(rename = "cantidadacreditada")]
    pub cantidad_acreditada: Option<i16>,
    #[sqlx(rename = "aplicabonificacion")]
    pub aplica_bonificacion: Option<bool>,
    #[sqlx(rename = "puntajecalculado")]
    pub puntaje_calculado: Option<rust_decimal::Decimal>,
    #[sqlx(rename = "puntajeasignado")]
    pub puntaje_asignado: Option<rust_decimal::Decimal>,
    #[sqlx(rename = "fechaevaluacion")]
    pub fecha_evaluacion: Option<chrono::DateTime<chrono::Utc>>,
}
