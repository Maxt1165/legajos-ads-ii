//! Fila de `app.usuario`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow)]
pub struct Usuario {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idrol")]
    pub id_rol: i16,
    #[sqlx(rename = "iddocente")]
    pub id_docente: Option<i32>,
    #[sqlx(rename = "nombreusuario")]
    pub nombre_usuario: String,
    #[sqlx(rename = "contrasenahash")]
    #[serde(skip_serializing)]
    pub contrasena_hash: String,
    #[sqlx(rename = "activo")]
    pub activo: bool,
    #[sqlx(rename = "esadministrador")]
    pub es_administrador: bool,
}
