use sqlx::{PgConnection, PgPool};
use uuid::Uuid;

use crate::entities::actividad::RegistroActividad;

pub struct ActividadRepository {
    pool: PgPool,
}

impl ActividadRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    /// RF19: consulta de operaciones. `solo_usuario = Some(id)` limita a las de ese usuario.
    pub async fn listar(
        &self,
        solo_usuario: Option<Uuid>,
        q: Option<&str>,
    ) -> Result<Vec<RegistroActividad>, sqlx::Error> {
        sqlx::query_as::<_, RegistroActividad>(
            r#"SELECT a.id, a.fecha_hora, a.usuario_id, u.nombre AS usuario_nombre,
                      a.operacion, a.objeto_afectado, a.objeto_id
               FROM registroactividad a
               JOIN usuario u ON u.id = a.usuario_id
               WHERE ($1::uuid IS NULL OR a.usuario_id = $1)
                 AND ($2::text IS NULL
                      OR LOWER(u.nombre || ' ' || a.operacion || ' ' || a.objeto_afectado)
                         LIKE '%' || LOWER($2) || '%')
               ORDER BY a.fecha_hora DESC
               LIMIT 200"#,
        )
        .bind(solo_usuario)
        .bind(q)
        .fetch_all(&self.pool)
        .await
    }
}

/// Registra una operación en la auditoría. Se llama DENTRO de la misma transacción que
/// la operación auditada: si la operación falla, tampoco queda el registro (y viceversa).
pub async fn registrar(
    conn: &mut PgConnection,
    usuario_id: Uuid,
    operacion: &str,
    objeto_afectado: &str,
    objeto_id: Option<Uuid>,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO registroactividad (usuario_id, operacion, objeto_afectado, objeto_id)
         VALUES ($1, $2, $3, $4)",
    )
    .bind(usuario_id)
    .bind(operacion)
    .bind(objeto_afectado)
    .bind(objeto_id)
    .execute(conn)
    .await?;
    Ok(())
}
