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
    entities::comision::{NuevaComision, NuevoMiembro},
    error::AppError,
};

/// GET /api/comisiones — listar comisiones
pub async fn listar_comisiones(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
) -> Result<Json<Vec<crate::entities::comision::ComisionEvaluadora>>, AppError> {
    let comisiones = state
        .comision_repository
        .listar()
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(comisiones))
}

/// POST /api/comisiones — crear comisión (admin)
pub async fn crear_comision(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<NuevaComision>,
) -> Result<(StatusCode, Json<crate::entities::comision::ComisionEvaluadora>), AppError> {
    let com = state
        .comision_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(com)))
}

/// GET /api/comisiones/{id}/miembros — listar miembros
pub async fn listar_miembros(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(comision_id): Path<Uuid>,
) -> Result<Json<Vec<crate::entities::comision::MiembroComision>>, AppError> {
    let miembros = state
        .comision_repository
        .listar_miembros(comision_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(miembros))
}

/// POST /api/comisiones/{id}/miembros — agregar miembro
pub async fn agregar_miembro(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(comision_id): Path<Uuid>,
    Json(datos): Json<NuevoMiembro>,
) -> Result<(StatusCode, Json<crate::entities::comision::MiembroComision>), AppError> {
    let miembro = state
        .comision_repository
        .agregar_miembro(actor.usuario_id, comision_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(miembro)))
}
