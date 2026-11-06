use chrono::{DateTime, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::documento::{NuevoDocumento, VersionDocumento},
    repositories::actividad,
};

const SELECT_DOCUMENTO: &str = r#"
    SELECT id, merito_id, nombre_archivo, content_type,
           contenido_base64, version, fecha_subida
    FROM versiondocumento"#;

pub struct DocumentoRepository {
    pool: PgPool,
}

impl DocumentoRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar_por_merito(&self, merito_id: Uuid) -> Result<Vec<VersionDocumento>, sqlx::Error> {
        let consulta = format!("{SELECT_DOCUMENTO} WHERE merito_id = $1 ORDER BY version DESC");
        sqlx::query_as::<_, VersionDocumento>(&consulta)
            .bind(merito_id)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<VersionDocumento, sqlx::Error> {
        let consulta = format!("{SELECT_DOCUMENTO} WHERE id = $1");
        sqlx::query_as::<_, VersionDocumento>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    /// Subir una nueva versión de documento para un mérito.
    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &NuevoDocumento,
    ) -> Result<VersionDocumento, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        // Obtener el siguiente número de versión
        let siguiente_version: i32 = sqlx::query_scalar(
            "SELECT COALESCE(MAX(version), 0) + 1 FROM versiondocumento WHERE merito_id = $1",
        )
        .bind(datos.merito_id)
        .fetch_one(&mut *tx)
        .await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO versiondocumento
               (merito_id, nombre_archivo, content_type, contenido_base64, version)
             VALUES ($1, $2, $3, $4, $5) RETURNING id",
        )
        .bind(datos.merito_id)
        .bind(&datos.nombre_archivo)
        .bind(&datos.content_type)
        .bind(&datos.contenido_base64)
        .bind(siguiente_version)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Subir documento",
            &datos.nombre_archivo,
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn eliminar(&self, actor_id: Uuid, id: Uuid) -> Result<(), sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query("DELETE FROM versiondocumento WHERE id = $1")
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
            "Eliminar documento",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        Ok(())
    }
}
