use std::sync::Arc;

use axum::{
    extract::{Path, State},
    http::StatusCode,
    Extension, Json,
};
use sqlx;
use uuid::Uuid;

use crate::{
    config::app_state::AppState,
    entities::criterio_calificacion::{
        CriterioActualizar, CriterioCalificacion, CriterioEntrada,
    },
    error::AppError,
};

/// GET /api/criterios-calificacion?item_id= — listar criterios de un ítem
pub async fn listar_criterios(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    axum::extract::Query(filtro): axum::extract::Query<ListarCriteriosFiltro>,
) -> Result<Json<Vec<CriterioCalificacion>>, AppError> {
    let criterios = state
        .criterio_repository
        .listar_por_item(filtro.item_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(criterios))
}

/// GET /api/criterios-calificacion/{id}
pub async fn obtener_criterio(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<Json<CriterioCalificacion>, AppError> {
    let criterio = state
        .criterio_repository
        .obtener(id)
        .await
        .map_err(|_| AppError::NoEncontrado("Criterio no encontrado.".into()))?;
    Ok(Json(criterio))
}

/// POST /api/criterios-calificacion — crear criterio
pub async fn crear_criterio(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<CriterioEntrada>,
) -> Result<(StatusCode, Json<CriterioCalificacion>), AppError> {
    let criterio = state
        .criterio_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(criterio)))
}

/// PUT /api/criterios-calificacion/{id} — actualizar criterio
pub async fn actualizar_criterio(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    Json(datos): Json<CriterioActualizar>,
) -> Result<Json<CriterioCalificacion>, AppError> {
    let criterio = state
        .criterio_repository
        .actualizar(actor.usuario_id, id, &datos)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => {
                AppError::NoEncontrado("Criterio no encontrado.".into())
            }
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(criterio))
}

/// DELETE /api/criterios-calificacion/{id}
pub async fn eliminar_criterio(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    state
        .criterio_repository
        .eliminar(actor.usuario_id, id)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => {
                AppError::NoEncontrado("Criterio no encontrado.".into())
            }
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Debug, serde::Deserialize)]
pub struct ListarCriteriosFiltro {
    pub item_id: Uuid,
}
