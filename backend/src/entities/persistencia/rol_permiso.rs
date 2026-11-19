//! Fila de `app.rolpermiso`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct RolPermiso {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "idrol")]
    pub id_rol: i16,
    #[sqlx(rename = "idpermiso")]
    pub id_permiso: i16,
    #[sqlx(rename = "activo")]
    pub activo: bool,
}
