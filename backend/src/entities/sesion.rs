use serde::Serialize;
use sqlx::FromRow;

use crate::error::AppError;

/// Quién está haciendo la petición. El middleware lo coloca en las extensiones del request.
///
/// Los procedimientos de Lesly (05) exigen `(p_usuario INT, p_sesion BIGINT)`
/// del usuario autenticado: `usuario_id` y `sesion_id` son exactamente esos valores.
#[derive(Debug, Clone, Serialize, FromRow)]
pub struct UsuarioAutenticado {
    pub usuario_id: i32,
    pub sesion_id: i64,
    pub nombre: String,
    pub rol_activo: String,
    pub es_administrador: bool,
    pub docente_id: Option<i32>,
}

impl UsuarioAutenticado {
    /// Autorización por rol: úsala al inicio de cada handler protegido.
    pub fn exigir_rol(&self, rol: &str) -> Result<(), AppError> {
        if self.rol_activo == rol {
            Ok(())
        } else {
            Err(AppError::Prohibido("No tienes permiso para esta operación.".into()))
        }
    }

    /// Autorización por marca de administrador (esAdministrador del modelo nuevo).
    pub fn exigir_administrador(&self) -> Result<(), AppError> {
        if self.es_administrador {
            Ok(())
        } else {
            Err(AppError::Prohibido("No tienes permiso para esta operación.".into()))
        }
    }
}

/// Datos mínimos para validar un inicio de sesión.
#[derive(Debug, FromRow)]
pub struct CredencialesUsuario {
    pub id: i32,
    pub nombre: String,
    pub contrasena_hash: String,
    pub activo: bool,
    pub rol: String,
    pub es_administrador: bool,
}
