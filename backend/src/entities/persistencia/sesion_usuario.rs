//! Fila de `app.sesionusuario`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct SesionUsuario {
    #[sqlx(rename = "id")]
    pub id: i64,
    #[sqlx(rename = "idusuario")]
    pub id_usuario: i32,
    #[sqlx(rename = "iniciadaen")]
    pub iniciada_en: chrono::DateTime<chrono::Utc>,
    #[sqlx(rename = "cerradaen")]
    pub cerrada_en: Option<chrono::DateTime<chrono::Utc>>,
    #[sqlx(rename = "detallestecnicos")]
    pub detalles_tecnicos: Option<serde_json::Value>,
}
