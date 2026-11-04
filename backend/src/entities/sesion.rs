use serde::Serialize;
use sqlx::FromRow;
use uuid::Uuid;

use crate::error::AppError;

/// Quién está haciendo la petición. El middleware lo coloca en las extensiones del request.
#[derive(Debug, Clone, Serialize, FromRow)]
pub struct UsuarioAutenticado {
    pub usuario_id: Uuid,
    pub nombre: String,
    pub rol_activo: String,
    pub roles: Vec<String>,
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
}

/// Datos mínimos para validar un inicio de sesión.
#[derive(Debug, FromRow)]
pub struct CredencialesUsuario {
    pub id: Uuid,
    pub nombre: String,
    pub password_hash: String,
    pub activo: bool,
    pub roles: Vec<String>,
}
