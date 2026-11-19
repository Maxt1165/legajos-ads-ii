//! Fila de `app.docente`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Docente {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "iddepartamento")]
    pub id_departamento: i16,
    #[sqlx(rename = "categoria")]
    pub categoria: super::Categoria,
    #[sqlx(rename = "dni")]
    pub dni: String,
    #[sqlx(rename = "nombres")]
    pub nombres: String,
    #[sqlx(rename = "apellidos")]
    pub apellidos: String,
    #[sqlx(rename = "correoinstitucional")]
    pub correo_institucional: String,
    #[sqlx(rename = "modalidad")]
    pub modalidad: String,
    #[sqlx(rename = "regimen")]
    pub regimen: Option<String>,
    #[sqlx(rename = "fechanombramiento")]
    pub fecha_nombramiento: chrono::NaiveDate,
    #[sqlx(rename = "fechaauxiliar")]
    pub fecha_auxiliar: Option<chrono::NaiveDate>,
    #[sqlx(rename = "fechaasociado")]
    pub fecha_asociado: Option<chrono::NaiveDate>,
    #[sqlx(rename = "fechaprincipal")]
    pub fecha_principal: Option<chrono::NaiveDate>,
}
