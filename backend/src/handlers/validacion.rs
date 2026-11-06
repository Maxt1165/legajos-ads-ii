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
    entities::validacion::{NuevaObservacion, NuevaValidacion},
    error::AppError,
};

/// GET /api/validaciones?documento_id= — listar validaciones de un documento
pub async fn listar_validaciones(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    axum::extract::Query(filtro): axum::extract::Query<ListarValidacionesFiltro>,
) -> Result<Json<Vec<crate::entities::validacion::Validacion>>, AppError> {
    let val = state
        .validacion_repository
        .listar_por_documento(filtro.documento_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(val))
}

/// POST /api/validaciones — validar un documento (comisión)
pub async fn validar_documento(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<NuevaValidacion>,
) -> Result<(StatusCode, Json<crate::entities::validacion::Validacion>), AppError> {
    let val = state
        .validacion_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(val)))
}

/// GET /api/observaciones?legajo_id= — listar observaciones de un legajo
pub async fn listar_observaciones(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    axum::extract::Query(filtro): axum::extract::Query<ListarObservacionesFiltro>,
) -> Result<Json<Vec<crate::entities::validacion::Observacion>>, AppError> {
    let obs = state
        .observacion_repository
        .listar_por_legajo(filtro.legajo_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(obs))
}

/// POST /api/observaciones — registrar observación (comisión)
pub async fn registrar_observacion(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<NuevaObservacion>,
) -> Result<(StatusCode, Json<crate::entities::validacion::Observacion>), AppError> {
    let obs = state
        .observacion_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(obs)))
}

/// PUT /api/observaciones/{id}/corregir — marcar observación como corregida
pub async fn corregir_observacion(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    axum::extract::Json(datos): axum::extract::Json<crate::entities::validacion::CorregirObservacion>,
) -> Result<Json<crate::entities::validacion::Observacion>, AppError> {
    let obs = state
        .observacion_repository
        .marcar_corregida(actor.usuario_id, id, datos.corregido)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Observación no encontrada.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(obs))
}

#[derive(Debug, serde::Deserialize)]
pub struct ListarValidacionesFiltro {
    pub documento_id: Uuid,
}

#[derive(Debug, serde::Deserialize)]
pub struct ListarObservacionesFiltro {
    pub legajo_id: Uuid,
}
