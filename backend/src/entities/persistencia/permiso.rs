//! Fila de `app.permiso`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Permiso {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "nombre")]
    pub nombre: String,
    #[sqlx(rename = "descripcion")]
    pub descripcion: Option<String>,
    #[sqlx(rename = "activo")]
    pub activo: bool,
}
