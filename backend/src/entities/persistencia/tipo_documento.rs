//! Fila de `app.tipodocumento`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct TipoDocumento {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "nombre")]
    pub nombre: String,
}
