//! Fila de `app.controlreglasimplementacion`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct ControlReglasImplementacion {
    #[sqlx(rename = "id")]
    pub id: bool,
    #[sqlx(rename = "marca")]
    pub marca: bool,
}
