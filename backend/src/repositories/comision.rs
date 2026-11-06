use chrono::{DateTime, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::comision::{ComisionEvaluadora, MiembroComision, NuevaComision, NuevoMiembro},
    repositories::actividad,
};

const SELECT_COMISION: &str = r#"
    SELECT id, convocatoria_id, departamento_id, estado::text AS estado, creado_en
    FROM comisionevaluadora"#;

pub struct ComisionRepository {
    pool: PgPool,
}

impl ComisionRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar(&self) -> Result<Vec<ComisionEvaluadora>, sqlx::Error> {
        let consulta = format!("{SELECT_COMISION} ORDER BY creado_en DESC");
        sqlx::query_as::<_, ComisionEvaluadora>(&consulta)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<ComisionEvaluadora, sqlx::Error> {
        let consulta = format!("{SELECT_COMISION} WHERE id = $1");
        sqlx::query_as::<_, ComisionEvaluadora>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &NuevaComision,
    ) -> Result<ComisionEvaluadora, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO comisionevaluadora (convocatoria_id, departamento_id, estado)
             VALUES ($1, $2, 'Activa') RETURNING id",
        )
        .bind(datos.convocatoria_id)
        .bind(datos.departamento_id)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Crear comisión evaluadora",
            &datos.convocatoria_id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn agregar_miembro(
        &self,
        actor_id: Uuid,
        comision_id: Uuid,
        datos: &NuevoMiembro,
    ) -> Result<MiembroComision, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO miembrocomision (comision_id, usuario_id, docente_id, activo)
             VALUES ($1, $2, $3, TRUE) RETURNING id",
        )
        .bind(comision_id)
        .bind(datos.usuario_id)
        .bind(datos.docente_id)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Agregar miembro a comisión",
            &datos.usuario_id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;

        sqlx::query_as::<_, MiembroComision>(
            "SELECT id, comision_id, usuario_id, docente_id, activo FROM miembrocomision WHERE id = $1",
        )
        .bind(id)
        .fetch_one(&self.pool)
        .await
    }

    pub async fn listar_miembros(&self, comision_id: Uuid) -> Result<Vec<MiembroComision>, sqlx::Error> {
        sqlx::query_as::<_, MiembroComision>(
            "SELECT id, comision_id, usuario_id, docente_id, activo FROM miembrocomision WHERE comision_id = $1 ORDER BY id",
        )
        .bind(comision_id)
        .fetch_all(&self.pool)
        .await
    }
}
