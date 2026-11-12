//! Fila de `app.subsanacion`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Subsanacion {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idversiondocumento")]
    pub id_version_documento: i16,
    #[sqlx(rename = "idobservaciondocumental")]
    pub id_observacion_documental: i32,
    #[sqlx(rename = "descripcionrespuesta")]
    pub descripcion_respuesta: String,
    #[sqlx(rename = "fechahorapresentacion")]
    pub fecha_hora_presentacion: chrono::DateTime<chrono::Utc>,
    #[sqlx(rename = "estadorevision")]
    pub estado_revision: bool,
}
