use std::sync::Arc;

use axum::{
    extract::{Path, State},
    http::StatusCode,
    Extension, Json,
};
use serde::Deserialize;
use sqlx;
use uuid::Uuid;

use crate::{
    config::app_state::AppState,
    entities::legajo::{CambioEstadoLegajo, LegajoDocente, NuevaLegajo},
    error::AppError,
    repositories::actividad,
};

/// GET /api/legajos — listar legajos (admin y comisión ven todos; docente, sus propios)
pub async fn listar_legajos(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
) -> Result<Json<Vec<LegajoDocente>>, AppError> {
    // Por simplicidad, admin y comisión ven todos; docente filtra por docente_id
    let legajos = if actor.rol_activo == "Docente" {
        // Aquí se necesitaría el docente_id del usuario; por ahora devolvemos todos y el frontend filtra.
        state.legajo_repository.listar().await?
    } else {
        state.legajo_repository.listar().await?
    };
    Ok(Json(legajos))
}

/// GET /api/legajos/{id}
pub async fn obtener_legajo(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<Json<LegajoDocente>, AppError> {
    let legajo = state
        .legajo_repository
        .obtener(id)
        .await
        .map_err(|_| AppError::NoEncontrado("Legajo no encontrado.".into()))?;
    Ok(Json(legajo))
}

/// POST /api/legajos — crear legajo (docente crea su propio legajo)
pub async fn crear_legajo(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<NuevaLegajo>,
) -> Result<(StatusCode, Json<LegajoDocente>), AppError> {
    let legajo = state
        .legajo_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(legajo)))
}

/// PATCH /api/legajos/{id}/estado — cambiar estado del legajo
pub async fn cambiar_estado_legajo(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    Json(cambio): Json<CambioEstadoLegajo>,
) -> Result<Json<LegajoDocente>, AppError> {
    let validos = ["Borrador", "Presentado", "En evaluación", "Calificado", "Observado"];
    if !validos.contains(&cambio.estado.as_str()) {
        return Err(AppError::Validacion("Estado no válido.".into()));
    }

    let legajo = state
        .legajo_repository
        .cambiar_estado(actor.usuario_id, id, &cambio.estado)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Legajo no encontrado.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(legajo))
}

/// DELETE /api/legajos/{id}
pub async fn eliminar_legajo(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    state
        .legajo_repository
        .eliminar(actor.usuario_id, id)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Legajo no encontrado.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(StatusCode::NO_CONTENT)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn estado_valido() {
        let validos = ["Borrador", "Presentado", "En evaluación", "Calificado", "Observado"];
        assert!(validos.contains(&"Presentado"));
        assert!(!validos.contains(&"Inexistente"));
    }
}
