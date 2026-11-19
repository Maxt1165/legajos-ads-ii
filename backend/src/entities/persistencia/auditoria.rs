//! Fila de `app.auditoria`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Auditoria {
    #[sqlx(rename = "id")]
    pub id: i64,
    #[sqlx(rename = "idusuario")]
    pub id_usuario: i32,
    #[sqlx(rename = "idsesionusuario")]
    pub id_sesion_usuario: i64,
    #[sqlx(rename = "idversiondoc")]
    pub id_version_doc: Option<i16>,
    #[sqlx(rename = "accion")]
    pub accion: String,
    #[sqlx(rename = "fechahora")]
    pub fecha_hora: chrono::DateTime<chrono::Utc>,
    #[sqlx(rename = "antes")]
    pub antes: Option<serde_json::Value>,
    #[sqlx(rename = "despues")]
    pub despues: Option<serde_json::Value>,
}
