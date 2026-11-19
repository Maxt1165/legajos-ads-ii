//! Fila de `app.asignacioncomision`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct AsignacionComision {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idpostulacion")]
    pub id_postulacion: i32,
    #[sqlx(rename = "idcomision")]
    pub id_comision: i32,
    #[sqlx(rename = "fecha")]
    pub fecha: chrono::NaiveDate,
}
