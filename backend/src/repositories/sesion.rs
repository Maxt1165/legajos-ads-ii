use chrono::{DateTime, Utc};
use sqlx::PgPool;

use crate::entities::sesion::{CredencialesUsuario, UsuarioAutenticado};

/// Sesiones sobre app.SesionUsuario (modelo de Lesly).
///
/// La tabla no tiene columna de expiración ni hash de token: ambos viven en
/// `detallesTecnicos` JSONB junto con la marca de "recuérdame".
///
/// IMPORTANTE (integración con los procedimientos del script 05): los CALL
/// exigen `(p_usuario INT, p_sesion BIGINT)`; `UsuarioAutenticado.usuario_id`
/// y `.sesion_id` provienen exactamente de estas tablas.
pub struct SesionRepository {
    pool: PgPool,
}

impl SesionRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    /// Identidad de acceso = nombreUsuario o el correo institucional del docente
    /// vinculado (los scripts de Lesly guardan el correo en app.Docente).
    /// Devuelve una sola fila: prioriza la coincidencia por nombreUsuario.
    pub async fn credenciales_por_identidad(
        &self,
        identidad: &str,
    ) -> Result<Option<CredencialesUsuario>, sqlx::Error> {
        sqlx::query_as::<_, CredencialesUsuario>(
            r#"SELECT u.id, u.nombreusuario AS nombre, u.contrasenahash AS contrasena_hash,
                      u.activo, r.nombre AS rol, u.esadministrador AS es_administrador
               FROM usuario u
               JOIN rol r ON r.id = u.idrol
               LEFT JOIN docente d ON d.id = u.iddocente
               WHERE LOWER(u.nombreusuario) = $1 OR LOWER(COALESCE(d.correoinstitucional, '')) = $1
               ORDER BY (CASE WHEN LOWER(u.nombreusuario) = $1 THEN 0 ELSE 1 END)
               LIMIT 1"#,
        )
        .bind(identidad)
        .fetch_optional(&self.pool)
        .await
    }

    /// Crea la sesión y devuelve su id (BIGINT) para los procedimientos.
    pub async fn crear(
        &self,
        usuario_id: i32,
        token_hash: &str,
        recordar: bool,
        expira_en: DateTime<Utc>,
    ) -> Result<i64, sqlx::Error> {
        sqlx::query_scalar(
            r#"INSERT INTO sesionusuario (idusuario, iniciadaen, detallestecnicos)
               VALUES ($1, CURRENT_TIMESTAMP,
                       jsonb_build_object('token_hash', $2, 'recordar', $3,
                                          'expira_en', $4::timestamptz))
               RETURNING id"#,
        )
        .bind(usuario_id)
        .bind(token_hash)
        .bind(recordar)
        .bind(expira_en)
        .fetch_one(&self.pool)
        .await
    }

    /// Sesión vigente = abierta (cerradaen NULL), no expirada y usuario activo.
    pub async fn usuario_por_token(
        &self,
        token_hash: &str,
    ) -> Result<Option<UsuarioAutenticado>, sqlx::Error> {
        sqlx::query_as::<_, UsuarioAutenticado>(
            r#"SELECT u.id AS usuario_id, s.id AS sesion_id, u.nombreusuario AS nombre,
                      r.nombre AS rol_activo, u.esadministrador AS es_administrador,
                      u.iddocente AS docente_id
               FROM sesionusuario s
               JOIN usuario u ON u.id = s.idusuario
               JOIN rol r ON r.id = u.idrol
               WHERE s.detallestecnicos->>'token_hash' = $1
                 AND s.cerradaen IS NULL
                 AND (s.detallestecnicos->>'expira_en')::timestamptz > CURRENT_TIMESTAMP
                 AND u.activo"#,
        )
        .bind(token_hash)
        .fetch_optional(&self.pool)
        .await
    }

    pub async fn cerrar(&self, token_hash: &str) -> Result<(), sqlx::Error> {
        sqlx::query(
            "UPDATE sesionusuario SET cerradaen = CURRENT_TIMESTAMP
             WHERE detallestecnicos->>'token_hash' = $1 AND cerradaen IS NULL",
        )
        .bind(token_hash)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    /// Cierra todas las sesiones abiertas de un usuario (al desactivarlo o
    /// restablecerle la contraseña).
    pub async fn cerrar_de_usuario(
        tx: &mut sqlx::PgConnection,
        usuario_id: i32,
    ) -> Result<(), sqlx::Error> {
        sqlx::query(
            "UPDATE sesionusuario SET cerradaen = CURRENT_TIMESTAMP
             WHERE idusuario = $1 AND cerradaen IS NULL",
        )
        .bind(usuario_id)
        .execute(tx)
        .await?;
        Ok(())
    }
}
