use chrono::NaiveDate;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::tabla::{Rubro, TablaCalificaciones},
    repositories::actividad,
};

const SELECT_TABLA: &str = r#"
    SELECT id, version::text AS version, vigencia_desde, vigencia_hasta,
           puntaje_minimo::float8 AS puntaje_minimo, estado::text AS estado
    FROM tablacalificaciones"#;

pub struct TablaRepository {
    pool: PgPool,
}

impl TablaRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar(&self) -> Result<Vec<TablaCalificaciones>, sqlx::Error> {
        let consulta = format!("{SELECT_TABLA} ORDER BY vigencia_desde DESC, version");
        sqlx::query_as::<_, TablaCalificaciones>(&consulta)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<TablaCalificaciones, sqlx::Error> {
        let consulta = format!("{SELECT_TABLA} WHERE id = $1");
        sqlx::query_as::<_, TablaCalificaciones>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn rubros(&self, tabla_id: Uuid) -> Result<Vec<Rubro>, sqlx::Error> {
        sqlx::query_as::<_, Rubro>(
            r#"SELECT id, tabla_id, numero, nombre::text AS nombre,
                      puntaje_maximo::float8 AS puntaje_maximo, instrucciones
               FROM rubro WHERE tabla_id = $1 ORDER BY numero"#,
        )
        .bind(tabla_id)
        .fetch_all(&self.pool)
        .await
    }

    /// (cantidad de rubros, suma de sus máximos)
    pub async fn resumen_rubros(&self, tabla_id: Uuid) -> Result<(i64, Option<f64>), sqlx::Error> {
        sqlx::query_as::<_, (i64, Option<f64>)>(
            "SELECT COUNT(*), SUM(puntaje_maximo)::float8 FROM rubro WHERE tabla_id = $1",
        )
        .bind(tabla_id)
        .fetch_one(&self.pool)
        .await
    }

    /// ¿La tabla está vigente y cubre todo el período de la convocatoria? (regla de CU14)
    pub async fn cubre_periodo(
        &self,
        tabla_id: Uuid,
        desde: NaiveDate,
        hasta: NaiveDate,
    ) -> Result<bool, sqlx::Error> {
        sqlx::query_scalar::<_, bool>(
            "SELECT EXISTS (SELECT 1 FROM tablacalificaciones
                            WHERE id = $1 AND estado = 'Vigente'
                              AND vigencia_desde <= $2 AND vigencia_hasta >= $3)",
        )
        .bind(tabla_id)
        .bind(desde)
        .bind(hasta)
        .fetch_one(&self.pool)
        .await
    }

    /// CU13 — Publicar una versión de la tabla.
    pub async fn publicar(&self, actor_id: Uuid, id: Uuid, version: &str) -> Result<TablaCalificaciones, sqlx::Error> {
        let mut tx = self.pool.begin().await?;
        sqlx::query("UPDATE tablacalificaciones SET estado = 'Vigente' WHERE id = $1")
            .bind(id)
            .execute(&mut *tx)
            .await?;
        actividad::registrar(&mut tx, actor_id, "Publicar versión de tabla", version, Some(id)).await?;
        tx.commit().await?;
        self.obtener(id).await
    }
}
