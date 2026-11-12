//! Fila de `app.registromerito`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct RegistroMerito {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idlegajo")]
    pub id_legajo: i32,
    #[sqlx(rename = "descripcion")]
    pub descripcion: String,
    #[sqlx(rename = "fechamerito")]
    pub fecha_merito: chrono::NaiveDate,
    #[sqlx(rename = "tipodocumento")]
    pub tipo_documento: Option<i16>,
    #[sqlx(rename = "datosespecíficos")]
    pub datos_especificos: Option<serde_json::Value>,
}
