use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::convocatoria::{Convocatoria, Facultad, NuevaConvocatoria},
    repositories::actividad,
};

const SELECT_CONVOCATORIA: &str = r#"
    SELECT c.id, c.codigo, c.facultad_id, f.nombre::text AS facultad, c.tipo_proceso::text AS tipo_proceso,
           c.fecha_apertura, c.fecha_cierre, c.numero_resolucion_autorizacion,
           c.estado::text AS estado, c.tabla_id, t.version::text AS tabla
    FROM convocatoria c
    JOIN facultad f ON f.id = c.facultad_id
    JOIN tablacalificaciones t ON t.id = c.tabla_id"#;

pub struct ConvocatoriaRepository {
    pool: PgPool,
}

impl ConvocatoriaRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar(&self, q: Option<&str>) -> Result<Vec<Convocatoria>, sqlx::Error> {
        let consulta = format!(
            r#"{SELECT_CONVOCATORIA}
               WHERE ($1::text IS NULL
                      OR LOWER(c.codigo || ' ' || f.nombre || ' ' || c.estado) LIKE '%' || LOWER($1) || '%')
               ORDER BY c.fecha_apertura DESC"#
        );
        sqlx::query_as::<_, Convocatoria>(&consulta)
            .bind(q)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<Convocatoria, sqlx::Error> {
        let consulta = format!("{SELECT_CONVOCATORIA} WHERE c.id = $1");
        sqlx::query_as::<_, Convocatoria>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn listar_facultades(&self) -> Result<Vec<Facultad>, sqlx::Error> {
        sqlx::query_as::<_, Facultad>(
            "SELECT id, codigo::text AS codigo, nombre::text AS nombre FROM facultad ORDER BY nombre",
        )
        .fetch_all(&self.pool)
        .await
    }

    /// CU14 — Registrar convocatoria nueva.
    pub async fn crear(&self, actor_id: Uuid, datos: &NuevaConvocatoria) -> Result<Convocatoria, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO convocatoria
               (codigo, facultad_id, tipo_proceso, fecha_apertura, fecha_cierre,
                numero_resolucion_autorizacion, tabla_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id",
        )
        .bind(&datos.codigo)
        .bind(datos.facultad_id)
        .bind(&datos.tipo_proceso)
        .bind(datos.fecha_apertura)
        .bind(datos.fecha_cierre)
        .bind(&datos.numero_resolucion_autorizacion)
        .bind(datos.tabla_id)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(&mut tx, actor_id, "Registrar convocatoria", &datos.codigo, Some(id)).await?;
        tx.commit().await?;
        self.obtener(id).await
    }

    /// CU14 — Cambiar el estado de una convocatoria existente (queda registrada la transición).
    pub async fn cambiar_estado(
        &self,
        actor_id: Uuid,
        id: Uuid,
        codigo: &str,
        anterior: &str,
        nuevo: &str,
    ) -> Result<Convocatoria, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query("UPDATE convocatoria SET estado = $2 WHERE id = $1")
            .bind(id)
            .bind(nuevo)
            .execute(&mut *tx)
            .await?
            .rows_affected();
        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        let operacion = format!("Cambiar estado: {anterior} → {nuevo}");
        actividad::registrar(&mut tx, actor_id, &operacion, codigo, Some(id)).await?;
        tx.commit().await?;
        self.obtener(id).await
    }
}
