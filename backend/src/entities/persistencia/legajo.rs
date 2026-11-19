//! Fila de `app.legajo`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Legajo {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "iddocente")]
    pub id_docente: i32,
    #[sqlx(rename = "fechaapertura")]
    pub fecha_apertura: chrono::NaiveDate,
}
