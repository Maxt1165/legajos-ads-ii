//! Fila de `app.validaciondocumento`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct ValidacionDocumento {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idpresentacionm")]
    pub id_presentacion_m: i32,
    #[sqlx(rename = "decision")]
    pub decision: Option<bool>,
    #[sqlx(rename = "fechahora")]
    pub fecha_hora: Option<chrono::DateTime<chrono::Utc>>,
}
