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
    entities::evaluacion::{EstadoEvaluacion, NuevaEvaluacion, PuntajeEntrada},
    error::AppError,
};

/// GET /api/evaluaciones — listar evaluaciones
pub async fn listar_evaluaciones(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
) -> Result<Json<Vec<crate::entities::evaluacion::Evaluacion>>, AppError> {
    let evaluaciones = state
        .evaluacion_repository
        .listar()
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(evaluaciones))
}

/// GET /api/evaluaciones/legajo/{legajo_id} — última evaluación de un legajo
pub async fn obtener_evaluacion_por_legajo(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(legajo_id): Path<Uuid>,
) -> Result<Json<crate::entities::evaluacion::Evaluacion>, AppError> {
    let ev = state
        .evaluacion_repository
        .obtener_por_legajo(legajo_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?
        .ok_or(AppError::NoEncontrado("Evaluación no encontrada para este legajo.".into()))?;
    Ok(Json(ev))
}

/// POST /api/evaluaciones — crear evaluación (comisión)
pub async fn crear_evaluacion(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<NuevaEvaluacion>,
) -> Result<(StatusCode, Json<crate::entities::evaluacion::Evaluacion>), AppError> {
    let ev = state
        .evaluacion_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(ev)))
}

/// PUT /api/evaluaciones/{id}/puntaje — asignar puntaje a un rubro
pub async fn asignar_puntaje(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(evaluacion_id): Path<Uuid>,
    Json(datos): Json<PuntajeEntrada>,
) -> Result<Json<crate::entities::evaluacion::PuntajeRubro>, AppError> {
    let puntaje = state
        .evaluacion_repository
        .actualizar_puntaje(
            actor.usuario_id,
            evaluacion_id,
            datos.rubro,
            datos.puntaje,
            &datos.observaciones,
        )
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Evaluación no encontrada.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(puntaje))
}

/// GET /api/evaluaciones/{id}/puntajes — listar puntajes de una evaluación
pub async fn listar_puntajes(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(evaluacion_id): Path<Uuid>,
) -> Result<Json<Vec<crate::entities::evaluacion::PuntajeRubro>>, AppError> {
    let puntajes = state
        .evaluacion_repository
        .listar_puntajes(evaluacion_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(puntajes))
}

/// PUT /api/evaluaciones/{id}/estado — cambiar estado de evaluación
pub async fn cambiar_estado_evaluacion(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    Json(estado): Json<EstadoEvaluacion>,
) -> Result<Json<crate::entities::evaluacion::Evaluacion>, AppError> {
    let nuevo = match estado {
        EstadoEvaluacion::Completa => "Completa",
        EstadoEvaluacion::EnActa => "En acta",
    };
    let ev = state
        .evaluacion_repository
        .cambiar_estado(actor.usuario_id, id, nuevo)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Evaluación no encontrada.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(ev))
}
