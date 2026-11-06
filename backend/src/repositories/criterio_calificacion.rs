use sqlx::PgPool;
use uuid::Uuid;

use crate::entities::criterio_calificacion::{
    CriterioActualizar, CriterioCalificacion, CriterioEntrada,
};
use crate::repositories::actividad;

const SELECT_CRITERIO: &str = r#"
    SELECT id, item_id, descripcion, puntaje_unidad::float8 AS puntaje_unidad,
           unidad_medida::text AS unidad_medida, limite_aplicable::float8 AS limite_aplicable,
           bonificacion_por_unidad::float8 AS bonificacion_por_unidad,
           condicion_aplicacion, regla_exclusion, regla_bonificacion
    FROM criterio_calificacion"#;

pub struct CriterioRepository {
    pool: PgPool,
}

impl CriterioRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar_por_item(&self, item_id: Uuid) -> Result<Vec<CriterioCalificacion>, sqlx::Error> {
        let consulta = format!("{SELECT_CRITERIO} WHERE item_id = $1 ORDER BY id");
        sqlx::query_as::<_, CriterioCalificacion>(&consulta)
            .bind(item_id)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<CriterioCalificacion, sqlx::Error> {
        let consulta = format!("{SELECT_CRITERIO} WHERE id = $1");
        sqlx::query_as::<_, CriterioCalificacion>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &CriterioEntrada,
    ) -> Result<CriterioCalificacion, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO criterio_calificacion
               (item_id, descripcion, puntaje_unidad, unidad_medida, limite_aplicable,
                bonificacion_por_unidad, condicion_aplicacion, regla_exclusion, regla_bonificacion)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id",
        )
        .bind(datos.item_id)
        .bind(&datos.descripcion)
        .bind(datos.puntaje_unidad)
        .bind(&datos.unidad_medida)
        .bind(datos.limite_aplicable)
        .bind(datos.bonificacion_por_unidad)
        .bind(&datos.condicion_aplicacion)
        .bind(&datos.regla_exclusion)
        .bind(&datos.regla_bonificacion)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Crear criterio de calificación",
            &datos.descripcion,
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn actualizar(
        &self,
        actor_id: Uuid,
        id: Uuid,
        datos: &CriterioActualizar,
    ) -> Result<CriterioCalificacion, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        sqlx::query(
            "UPDATE criterio_calificacion
             SET item_id = COALESCE($2, item_id),
                 descripcion = COALESCE($3, descripcion),
                 puntaje_unidad = COALESCE($4, puntaje_unidad),
                 unidad_medida = COALESCE($5, unidad_medida),
                 limite_aplicable = COALESCE($6, limite_aplicable),
                 bonificacion_por_unidad = COALESCE($7, bonificacion_por_unidad),
                 condicion_aplicacion = COALESCE($8, condicion_aplicacion),
                 regla_exclusion = COALESCE($9, regla_exclusion),
                 regla_bonificacion = COALESCE($10, regla_bonificacion)
             WHERE id = $1",
        )
        .bind(id)
        .bind(datos.item_id)
        .bind(&datos.descripcion)
        .bind(datos.puntaje_unidad)
        .bind(&datos.unidad_medida)
        .bind(datos.limite_aplicable.as_ref().and_then(|v| v.as_ref()))
        .bind(datos.bonificacion_por_unidad.as_ref().and_then(|v| v.as_ref()))
        .bind(datos.condicion_aplicacion.as_ref().and_then(|v| v.as_ref()))
        .bind(datos.regla_exclusion.as_ref().and_then(|v| v.as_ref()))
        .bind(datos.regla_bonificacion.as_ref().and_then(|v| v.as_ref()))
        .execute(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Actualizar criterio de calificación",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn eliminar(&self, actor_id: Uuid, id: Uuid) -> Result<(), sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query("DELETE FROM criterio_calificacion WHERE id = $1")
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
            "Eliminar criterio de calificación",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        Ok(())
    }
}
