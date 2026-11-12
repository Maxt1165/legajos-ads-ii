use serde::Serialize;
use sqlx::FromRow;

/// Usuario tal como lo ve la API (nunca incluye el hash de la contraseña).
///
/// Modelo BD: app.Usuario tiene UN solo rol (idRol → app.Rol) y la marca
/// esAdministrador. El nombre para mostrar se toma del Docente vinculado
/// (nombres + apellidos) o, si no tiene, del propio nombreUsuario.
#[derive(Debug, Serialize, FromRow)]
pub struct Usuario {
    pub id: i32,
    /// Nombre para mostrar (docente vinculado o nombreUsuario).
    pub nombre: String,
    pub nombre_usuario: String,
    /// Solo si la cuenta está vinculada a un docente (el correo vive en Docente).
    pub correo_institucional: Option<String>,
    pub rol: String,
    pub es_administrador: bool,
    pub activo: bool,
    pub docente_id: Option<i32>,
}
