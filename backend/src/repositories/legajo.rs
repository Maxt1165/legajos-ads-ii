use chrono::{DateTime, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::legajo::{CambioEstadoLegajo, LegajoDocente, NuevaLegajo},
    repositories::actividad,
};

const SELECT_LEGAJO: &str = r#"
    SELECT id, docente_id, convocatoria_id, estado::text AS estado,
           presentado_en, creado_en, actualizado_en
    FROM legajodocente"#;

pub struct LegajoRepository {
    pool: PgPool,
}

impl LegajoRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar(&self) -> Result<Vec<LegajoDocente>, sqlx::Error> {
        let consulta = format!("{SELECT_LEGAJO} ORDER BY creado_en DESC");
        sqlx::query_as::<_, LegajoDocente>(&consulta)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<LegajoDocente, sqlx::Error> {
        let consulta = format!("{SELECT_LEGAJO} WHERE id = $1");
        sqlx::query_as::<_, LegajoDocente>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn obtener_por_docente_convocatoria(
        &self,
        docente_id: Uuid,
        convocatoria_id: Uuid,
    ) -> Result<Option<LegajoDocente>, sqlx::Error> {
        let consulta = format!("{SELECT_LEGAJO} WHERE docente_id = $1 AND convocatoria_id = $2");
        sqlx::query_as::<_, LegajoDocente>(&consulta)
            .bind(docente_id)
            .bind(convocatoria_id)
            .fetch_optional(&self.pool)
            .await
    }

    /// CU01 — Crear legajo de docente para una convocatoria.
    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &NuevaLegajo,
    ) -> Result<LegajoDocente, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO legajodocente (docente_id, convocatoria_id, estado)
             VALUES ($1, $2, 'Borrador') RETURNING id",
        )
        .bind(datos.docente_id)
        .bind(datos.convocatoria_id)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Crear legajo",
            &datos.docente_id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    /// Cambiar el estado de un legajo (Borrador -> Presentado, etc.).
    pub async fn cambiar_estado(
        &self,
        actor_id: Uuid,
        id: Uuid,
        nuevo_estado: &str,
    ) -> Result<LegajoDocente, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query(
            "UPDATE legajodocente SET estado = $2, actualizado_en = NOW()
             WHERE id = $1",
        )
        .bind(id)
        .bind(nuevo_estado)
        .execute(&mut *tx)
        .await?
        .rows_affected();

        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        if nuevo_estado == "Presentado" {
            sqlx::query(
                "UPDATE legajodocente SET presentado_en = NOW() WHERE id = $1",
            )
            .bind(id)
            .execute(&mut *tx)
            .await?;
        }

        actividad::registrar(
            &mut tx,
            actor_id,
            &format!("Cambiar estado de legajo: {nuevo_estado}"),
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn eliminar(&self, actor_id: Uuid, id: Uuid) -> Result<(), sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query("DELETE FROM legajodocente WHERE id = $1")
            .bind(id)
            .execute(&mut *tx)
            .await?
            .rows_affected();

        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        actividad::registrar(
            &mut tx,
            actor_id,
            "Eliminar legajo",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        Ok(())
    }
}
