//! Fila de `app.miembrocomision`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct MiembroComision {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idcomision")]
    pub id_comision: i32,
    #[sqlx(rename = "idusuario")]
    pub id_usuario: i32,
    #[sqlx(rename = "cargo")]
    pub cargo: String,
    #[sqlx(rename = "fechaincorporacion")]
    pub fecha_incorporacion: chrono::NaiveDate,
    #[sqlx(rename = "fechatermino")]
    pub fecha_termino: Option<chrono::NaiveDate>,
}
