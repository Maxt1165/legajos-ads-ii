//! Fila de `app.facultad`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Facultad {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "codigofacultad")]
    pub codigo_facultad: String,
    #[sqlx(rename = "nombre")]
    pub nombre: String,
}
