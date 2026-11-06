use chrono::NaiveDate;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::merito::{MeritoActualizar, NuevoMerito, RegistroMerito},
    repositories::actividad,
};

const SELECT_MERITO: &str = r#"
    SELECT id, legajo_id, rubro, item_id, subitem, descripcion, fecha,
           institucion, cantidad, creado_en
    FROM registromerito"#;

pub struct MeritoRepository {
    pool: PgPool,
}

impl MeritoRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar_por_legajo(&self, legajo_id: Uuid) -> Result<Vec<RegistroMerito>, sqlx::Error> {
        let consulta = format!("{SELECT_MERITO} WHERE legajo_id = $1 ORDER BY rubro, creado_en");
        sqlx::query_as::<_, RegistroMerito>(&consulta)
            .bind(legajo_id)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<RegistroMerito, sqlx::Error> {
        let consulta = format!("{SELECT_MERITO} WHERE id = $1");
        sqlx::query_as::<_, RegistroMerito>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    /// CU02 — Registrar un mérito dentro de un legajo.
    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &NuevoMerito,
    ) -> Result<RegistroMerito, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO registromerito
               (legajo_id, rubro, item_id, subitem, descripcion, fecha, institucion, cantidad)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
        )
        .bind(datos.legajo_id)
        .bind(datos.rubro)
        .bind(datos.item_id)
        .bind(&datos.subitem)
        .bind(&datos.descripcion)
        .bind(datos.fecha)
        .bind(&datos.institucion)
        .bind(&datos.cantidad)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Registrar mérito",
            &datos.subitem,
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
        datos: &MeritoActualizar,
    ) -> Result<RegistroMerito, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let mut sets = Vec::new();
        let mut bind_count = 1;

        if let Some(rubro) = datos.rubro {
            sets.push(format!("rubro = ${bind_count}"));
            bind_count += 1;
        }
        // ... (simplificado: se actualizan todos los campos enviados)

        let filas = sqlx::query(
            "UPDATE registromerito
             SET rubro = COALESCE($2, rubro),
                 item_id = COALESCE($3, item_id),
                 subitem = COALESCE($4, subitem),
                 descripcion = COALESCE($5, descripcion),
                 fecha = COALESCE($6, fecha),
                 institucion = COALESCE($7, institucion),
                 cantidad = COALESCE($8, cantidad)
             WHERE id = $1",
        )
        .bind(id)
        .bind(datos.rubro)
        .bind(datos.item_id)
        .bind(&datos.subitem)
        .bind(&datos.descripcion)
        .bind(datos.fecha)
        .bind(&datos.institucion)
        .bind(&datos.cantidad)
        .execute(&mut *tx)
        .await?
        .rows_affected();

        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        actividad::registrar(
            &mut tx,
            actor_id,
            "Actualizar mérito",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn eliminar(&self, actor_id: Uuid, id: Uuid) -> Result<(), sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query("DELETE FROM registromerito WHERE id = $1")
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
            "Eliminar mérito",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        Ok(())
    }
}
