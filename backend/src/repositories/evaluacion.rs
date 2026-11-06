use chrono::{DateTime, Utc};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::evaluacion::{Evaluacion, NuevaEvaluacion, PuntajeEntrada, PuntajeRubro},
    entities::resultado::{PuntajeRubroResultado, ResultadoLegajo},
    repositories::actividad,
};

const SELECT_EVALUACION: &str = r#"
    SELECT id, legajo_id, comision_id, estado::text AS estado,
           total_puntaje::float8 AS total_puntaje, evaluado_en, acta_url,
           creado_en, actualizado_en
    FROM evaluacion"#;

pub struct EvaluacionRepository {
    pool: PgPool,
}

impl EvaluacionRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar(&self) -> Result<Vec<Evaluacion>, sqlx::Error> {
        let consulta = format!("{SELECT_EVALUACION} ORDER BY creado_en DESC");
        sqlx::query_as::<_, Evaluacion>(&consulta)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<Evaluacion, sqlx::Error> {
        let consulta = format!("{SELECT_EVALUACION} WHERE id = $1");
        sqlx::query_as::<_, Evaluacion>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn obtener_por_legajo(&self, legajo_id: Uuid) -> Result<Option<Evaluacion>, sqlx::Error> {
        let consulta = format!("{SELECT_EVALUACION} WHERE legajo_id = $1 ORDER BY creado_en DESC LIMIT 1");
        sqlx::query_as::<_, Evaluacion>(&consulta)
            .bind(legajo_id)
            .fetch_optional(&self.pool)
            .await
    }

    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &NuevaEvaluacion,
    ) -> Result<Evaluacion, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO evaluacion (legajo_id, comision_id, estado)
             VALUES ($1, $2, 'Borrador') RETURNING id",
        )
        .bind(datos.legajo_id)
        .bind(datos.comision_id)
        .fetch_one(&mut *tx)
        .await?;

        actividad::registrar(
            &mut tx,
            actor_id,
            "Crear evaluación",
            &datos.legajo_id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    pub async fn actualizar_puntaje(
        &self,
        actor_id: Uuid,
        evaluacion_id: Uuid,
        rubro: i16,
        puntaje: f64,
        observaciones: &str,
    ) -> Result<PuntajeRubro, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query(
            "INSERT INTO puntuerubro (evaluacion_id, rubro, puntaje, observaciones)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (evaluacion_id, rubro)
             DO UPDATE SET puntaje = EXCLUDED.puntaje, observaciones = EXCLUDED.observaciones",
        )
        .bind(evaluacion_id)
        .bind(rubro)
        .bind(puntaje)
        .bind(observaciones)
        .execute(&mut *tx)
        .await?
        .rows_affected();

        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        actividad::registrar(
            &mut tx,
            actor_id,
            &format!("Asignar puntaje rubro {rubro}: {puntaje}"),
            &evaluacion_id.to_string(),
            Some(evaluacion_id),
        )
        .await?;

        tx.commit().await?;

        sqlx::query_as::<_, PuntajeRubro>(
            "SELECT id, evaluacion_id, rubro, puntaje::float8 AS puntaje, observaciones
             FROM puntuerubro WHERE evaluacion_id = $1 AND rubro = $2",
        )
        .bind(evaluacion_id)
        .bind(rubro)
        .fetch_one(&self.pool)
        .await
    }

    pub async fn listar_puntajes(&self, evaluacion_id: Uuid) -> Result<Vec<PuntajeRubro>, sqlx::Error> {
        sqlx::query_as::<_, PuntajeRubro>(
            "SELECT id, evaluacion_id, rubro, puntaje::float8 AS puntaje, observaciones
             FROM puntuerubro WHERE evaluacion_id = $1 ORDER BY rubro",
        )
        .bind(evaluacion_id)
        .fetch_all(&self.pool)
        .await
    }

    pub async fn cambiar_estado(
        &self,
        actor_id: Uuid,
        id: Uuid,
        nuevo_estado: &str,
    ) -> Result<Evaluacion, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query(
            "UPDATE evaluacion SET estado = $2, actualizado_en = NOW()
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

        if nuevo_estado == "Completa" {
            sqlx::query("UPDATE evaluacion SET evaluado_en = NOW() WHERE id = $1")
                .bind(id)
                .execute(&mut *tx)
                .await?;
        }

        actividad::registrar(
            &mut tx,
            actor_id,
            &format!("Cambiar estado de evaluación: {nuevo_estado}"),
            &id.to_string(),
            Some(id),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    /// CU11 — Consultar resultados de evaluaciones con sus puntajes por rubro.
    pub async fn consultar_resultados(
        &self,
        docente_id: Option<Uuid>,
        convocatoria_id: Option<Uuid>,
    ) -> Result<Vec<ResultadoLegajo>, sqlx::Error> {
        let consulta = r#"
            SELECT
                ld.id AS legajo_id,
                ld.docente_id,
                ld.convocatoria_id,
                c.codigo AS codigo_convocatoria,
                ld.estado::text AS estado_legajo,
                e.estado::text AS estado_evaluacion,
                e.total_puntaje::float8 AS total_puntaje,
                e.evaluado_en
            FROM legajodocente ld
            JOIN convocatoria c ON c.id = ld.convocatoria_id
            LEFT JOIN evaluacion e ON e.legajo_id = ld.id
            WHERE ($1::uuid IS NULL OR ld.docente_id = $1)
              AND ($2::uuid IS NULL OR ld.convocatoria_id = $2)
            ORDER BY ld.creado_en DESC
        "#;

        let filas = sqlx::query_as::<_, ResultadoLegajo>(consulta)
            .bind(docente_id)
            .bind(convocatoria_id)
            .fetch_all(&self.pool)
            .await?;

        // Cargar puntajes por rubro para cada resultado
        let mut resultados = Vec::new();
        for fila in filas {
            let puntajes = self.listar_puntajes_evaluacion_por_legajo(fila.legajo_id).await?;
            resultados.push(ResultadoLegajo {
                puntajes_por_rubro: puntajes,
                ..fila
            });
        }

        Ok(resultados)
    }

    /// CU11 — Obtener resultado de un legajo específico con sus puntajes.
    pub async fn obtener_resultado_legajo(
        &self,
        legajo_id: Uuid,
    ) -> Result<ResultadoLegajo, sqlx::Error> {
        let consulta = r#"
            SELECT
                ld.id AS legajo_id,
                ld.docente_id,
                ld.convocatoria_id,
                c.codigo AS codigo_convocatoria,
                ld.estado::text AS estado_legajo,
                e.estado::text AS estado_evaluacion,
                e.total_puntaje::float8 AS total_puntaje,
                e.evaluado_en
            FROM legajodocente ld
            JOIN convocatoria c ON c.id = ld.convocatoria_id
            LEFT JOIN evaluacion e ON e.legajo_id = ld.id
            WHERE ld.id = $1
        "#;

        let mut fila: ResultadoLegajo = sqlx::query_as(consulta)
            .bind(legajo_id)
            .fetch_one(&self.pool)
            .await?;

        fila.puntajes_por_rubro = self.listar_puntajes_evaluacion_por_legajo(legajo_id).await?;

        Ok(fila)
    }

    /// Puntajes de evaluación agrupados por legajo (para resultados).
    async fn listar_puntajes_evaluacion_por_legajo(
        &self,
        legajo_id: Uuid,
    ) -> Result<Vec<PuntajeRubroResultado>, sqlx::Error> {
        sqlx::query_as::<_, PuntajeRubroResultado>(
            r#"
            SELECT pr.rubro, pr.puntaje::float8 AS puntaje, pr.observaciones
            FROM puntuerubro pr
            JOIN evaluacion e ON e.id = pr.evaluacion_id
            WHERE e.legajo_id = $1
            ORDER BY pr.rubro
        "#,
        )
        .bind(legajo_id)
        .fetch_all(&self.pool)
        .await
    }
}
