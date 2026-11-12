//! Fila de `app.versiondocumento`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct VersionDocumento {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "idregistromerito")]
    pub id_registro_merito: i32,
    #[sqlx(rename = "numeroversion")]
    pub numero_version: i16,
    #[sqlx(rename = "nombrearchivo")]
    pub nombre_archivo: String,
    #[sqlx(rename = "fechahoraregistro")]
    pub fecha_hora_registro: chrono::DateTime<chrono::Utc>,
    #[sqlx(rename = "rutaarchivo")]
    pub ruta_archivo: String,
}
