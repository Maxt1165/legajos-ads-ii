//! Fila de `app.informeevaluacion`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct InformeEvaluacion {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idevaluacionlegajo")]
    pub id_evaluacion_legajo: i32,
    #[sqlx(rename = "numero")]
    pub numero: i16,
    #[sqlx(rename = "version")]
    pub version: i16,
    #[sqlx(rename = "fechaemision")]
    pub fecha_emision: Option<chrono::DateTime<chrono::Utc>>,
    #[sqlx(rename = "contenido")]
    pub contenido: Option<serde_json::Value>,
    #[sqlx(rename = "estadopublicacion")]
    pub estado_publicacion: bool,
    #[sqlx(rename = "fechapublicacion")]
    pub fecha_publicacion: Option<chrono::DateTime<chrono::Utc>>,
}
