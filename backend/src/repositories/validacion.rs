use chrono::{DateTime, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::validacion::{NuevaObservacion, NuevaValidacion, Observacion, Validacion},
    repositories::actividad,
};

const SELECT_VALIDACION: &str = r#"
    SELECT id, documento_id, evaluacion_id, veredicto::text AS veredicto,
           justificacion, version_id, creado_en
    FROM validacion"#;

pub struct ValidacionRepository {
    pool: PgPool,
}

impl ValidacionRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar_por_documento(&self, documento_id: Uuid) -> Result<Vec<Validacion>, sqlx::Error> {
        let consulta = format!("{SELECT_VALIDACION} WHERE documento_id = $1 ORDER BY creado_en DESC");
        sqlx::query_as::<_, Validacion>(&consulta)
            .bind(documento_id)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &NuevaValidacion,
    ) -> Result<Validacion, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO validacion (documento_id, evaluacion_id, veredicto, justificacion, version_id)
             VALUES ($1, $2, $3, $4, $5) RETURNING id",
        )
        .bind(datos.documento_id)
        .bind(datos.evaluacion_id)
        .bind(&datos.veredicto)
        .bind(&datos.justificacion)
        .bind(datos.version_id)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Validar documento",
            &datos.documento_id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;

        sqlx::query_as::<_, Validacion>(
            "SELECT id, documento_id, evaluacion_id, veredicto::text AS veredicto,
                    justificacion, version_id, creado_en
             FROM validacion WHERE id = $1",
        )
        .bind(id)
        .fetch_one(&self.pool)
        .await
    }
}

const SELECT_OBSERVACION: &str = r#"
    SELECT id, legajo_id, rubro, detalle, fecha_limite, corregido, corregido_en
    FROM observacion"#;

pub struct ObservacionRepository {
    pool: PgPool,
}

impl ObservacionRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar_por_legajo(&self, legajo_id: Uuid) -> Result<Vec<Observacion>, sqlx::Error> {
        let consulta = format!("{SELECT_OBSERVACION} WHERE legajo_id = $1 ORDER BY rubro");
        sqlx::query_as::<_, Observacion>(&consulta)
            .bind(legajo_id)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &NuevaObservacion,
    ) -> Result<Observacion, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO observacion (legajo_id, rubro, detalle, fecha_limite)
             VALUES ($1, $2, $3, $4) RETURNING id",
        )
        .bind(datos.legajo_id)
        .bind(datos.rubro)
        .bind(&datos.detalle)
        .bind(datos.fecha_limite)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Registrar observación",
            &datos.detalle,
            Some(id),
        )
        .await?;

        tx.commit().await?;

        sqlx::query_as::<_, Observacion>(
            "SELECT id, legajo_id, rubro, detalle, fecha_limite, corregido, corregido_en
             FROM observacion WHERE id = $1",
        )
        .bind(id)
        .fetch_one(&self.pool)
        .await
    }

    pub async fn marcar_corregida(
        &self,
        actor_id: Uuid,
        id: Uuid,
        corregida: bool,
    ) -> Result<Observacion, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query(
            "UPDATE observacion SET corregido = $2,
                    corregido_en = CASE WHEN $2 THEN NOW() ELSE NULL END
             WHERE id = $1",
        )
        .bind(id)
        .bind(corregida)
        .execute(&mut *tx)
        .await?
        .rows_affected();

        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        actividad::registrar(
            &mut tx,
            actor_id,
            &format!("Observación marcada como corregida: {corregida}"),
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;

        sqlx::query_as::<_, Observacion>(
            "SELECT id, legajo_id, rubro, detalle, fecha_limite, corregido, corregido_en
             FROM observacion WHERE id = $1",
        )
        .bind(id)
        .fetch_one(&self.pool)
        .await
    }
}
