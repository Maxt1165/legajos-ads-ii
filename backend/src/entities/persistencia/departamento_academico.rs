//! Fila de `app.departamentoacademico`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct DepartamentoAcademico {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "idfacultad")]
    pub id_facultad: i16,
    #[sqlx(rename = "nombre")]
    pub nombre: String,
}
