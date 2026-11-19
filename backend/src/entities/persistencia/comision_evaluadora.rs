//! Fila de `app.comisionevaluadora`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct ComisionEvaluadora {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idconvocatoria")]
    pub id_convocatoria: i32,
    #[sqlx(rename = "iddepartamento")]
    pub id_departamento: i16,
    #[sqlx(rename = "fechainstalacion")]
    pub fecha_instalacion: Option<chrono::NaiveDate>,
}
