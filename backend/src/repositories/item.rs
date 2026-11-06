use sqlx::PgPool;
use uuid::Uuid;

use crate::entities::item::{Item, ItemActualizar, ItemEntrada};
use crate::repositories::actividad;

const SELECT_ITEM: &str = r#"
    SELECT id, rubro_id, padre_id, codigo, denominacion, orden,
           puntaje_maximo::float8 AS puntaje_maximo, permite_registro,
           modo_acumulacion::text AS modo_acumulacion,
           documentacion_requerida, datos_requeridos, instrucciones
    FROM item"#;

pub struct ItemRepository {
    pool: PgPool,
}

impl ItemRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar_por_rubro(&self, rubro_id: Uuid) -> Result<Vec<Item>, sqlx::Error> {
        let consulta = format!("{SELECT_ITEM} WHERE rubro_id = $1 ORDER BY orden");
        sqlx::query_as::<_, Item>(&consulta)
            .bind(rubro_id)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<Item, sqlx::Error> {
        let consulta = format!("{SELECT_ITEM} WHERE id = $1");
        sqlx::query_as::<_, Item>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &ItemEntrada,
    ) -> Result<Item, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO item
               (rubro_id, padre_id, codigo, denominacion, orden, puntaje_maximo,
                permite_registro, modo_acumulacion, documentacion_requerida,
                datos_requeridos, instrucciones)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id",
        )
        .bind(datos.rubro_id)
        .bind(datos.padre_id)
        .bind(&datos.codigo)
        .bind(&datos.denominacion)
        .bind(datos.orden)
        .bind(datos.puntaje_maximo)
        .bind(datos.permite_registro)
        .bind(&datos.modo_acumulacion)
        .bind(&datos.documentacion_requerida)
        .bind(&datos.datos_requeridos)
        .bind(&datos.instrucciones)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Crear ítem",
            &datos.codigo,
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
        datos: &ItemActualizar,
    ) -> Result<Item, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        sqlx::query(
            "UPDATE item
             SET rubro_id = COALESCE($2, rubro_id),
                 padre_id = COALESCE($3, padre_id),
                 codigo = COALESCE($4, codigo),
                 denominacion = COALESCE($5, denominacion),
                 orden = COALESCE($6, orden),
                 puntaje_maximo = COALESCE($7, puntaje_maximo),
                 permite_registro = COALESCE($8, permite_registro),
                 modo_acumulacion = COALESCE($9, modo_acumulacion),
                 documentacion_requerida = COALESCE($10, documentacion_requerida),
                 datos_requeridos = COALESCE($11, datos_requeridos),
                 instrucciones = COALESCE($12, instrucciones)
             WHERE id = $1",
        )
        .bind(id)
        .bind(datos.rubro_id.as_ref().and_then(|v| v.as_ref()))
        .bind(datos.padre_id.as_ref().and_then(|v| v.as_ref()))
        .bind(&datos.codigo)
        .bind(&datos.denominacion)
        .bind(datos.orden)
        .bind(datos.puntaje_maximo.as_ref().and_then(|v| v.as_ref()))
        .bind(datos.permite_registro)
        .bind(&datos.modo_acumulacion)
        .bind(&datos.documentacion_requerida)
        .bind(&datos.datos_requeridos)
        .bind(&datos.instrucciones)
        .execute(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Actualizar ítem",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn eliminar(&self, actor_id: Uuid, id: Uuid) -> Result<(), sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query("DELETE FROM item WHERE id = $1")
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
            "Eliminar ítem",
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        Ok(())
    }
}
