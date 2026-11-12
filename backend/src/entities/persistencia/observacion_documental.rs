//! Fila de `app.observaciondocumental`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct ObservacionDocumental {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idvalidacion")]
    pub id_validacion: i32,
    #[sqlx(rename = "justificacion")]
    pub justificacion: String,
    #[sqlx(rename = "fechalimite")]
    pub fecha_limite: Option<chrono::DateTime<chrono::Utc>>,
    #[sqlx(rename = "estado")]
    pub estado: bool,
}
