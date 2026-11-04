use chrono::{DateTime, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::entities::sesion::{CredencialesUsuario, UsuarioAutenticado};

pub struct SesionRepository {
    pool: PgPool,
}

impl SesionRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn credenciales_por_correo(
        &self,
        correo: &str,
    ) -> Result<Option<CredencialesUsuario>, sqlx::Error> {
        sqlx::query_as::<_, CredencialesUsuario>(
            r#"SELECT u.id, u.nombre, u.password_hash, u.activo,
                      ARRAY(SELECT r.nombre::text FROM usuariorol ur
                            JOIN rol r ON r.id = ur.rol_id
                            WHERE ur.usuario_id = u.id ORDER BY r.nombre) AS roles
               FROM usuario u
               WHERE LOWER(u.correo_institucional) = $1"#,
        )
        .bind(correo)
        .fetch_optional(&self.pool)
        .await
    }

    pub async fn crear(
        &self,
        usuario_id: Uuid,
        token_hash: &str,
        rol_activo: &str,
        recordar: bool,
        expira_en: DateTime<Utc>,
    ) -> Result<(), sqlx::Error> {
        sqlx::query(
            "INSERT INTO sesion (usuario_id, token_hash, rol_activo, recordar, fecha_expiracion)
             VALUES ($1, $2, $3, $4, $5)",
        )
        .bind(usuario_id)
        .bind(token_hash)
        .bind(rol_activo)
        .bind(recordar)
        .bind(expira_en)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    /// Sesión vigente = no cerrada, no expirada, usuario activo y rol activo aún asignado.
    pub async fn usuario_por_token(
        &self,
        token_hash: &str,
    ) -> Result<Option<UsuarioAutenticado>, sqlx::Error> {
        sqlx::query_as::<_, UsuarioAutenticado>(
            r#"SELECT u.id AS usuario_id, u.nombre, s.rol_activo,
                      ARRAY(SELECT r.nombre::text FROM usuariorol ur
                            JOIN rol r ON r.id = ur.rol_id
                            WHERE ur.usuario_id = u.id ORDER BY r.nombre) AS roles
               FROM sesion s
               JOIN usuario u ON u.id = s.usuario_id
               WHERE s.token_hash = $1
                 AND s.fecha_cierre IS NULL
                 AND s.fecha_expiracion > NOW()
                 AND u.activo = TRUE
                 AND EXISTS (SELECT 1 FROM usuariorol ur JOIN rol r ON r.id = ur.rol_id
                             WHERE ur.usuario_id = u.id AND r.nombre = s.rol_activo)"#,
        )
        .bind(token_hash)
        .fetch_optional(&self.pool)
        .await
    }

    pub async fn cerrar(&self, token_hash: &str) -> Result<(), sqlx::Error> {
        sqlx::query(
            "UPDATE sesion SET fecha_cierre = NOW() WHERE token_hash = $1 AND fecha_cierre IS NULL",
        )
        .bind(token_hash)
        .execute(&self.pool)
        .await?;
        Ok(())
    }
}
