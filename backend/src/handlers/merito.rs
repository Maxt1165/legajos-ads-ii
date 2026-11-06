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
    entities::merito::{MeritoActualizar, NuevoMerito, RegistroMerito},
    error::AppError,
};

/// GET /api/meritos?legajo_id= — listar méritos de un legajo
pub async fn listar_meritos(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    axum::extract::Query(filtro): axum::extract::Query<ListarMeritosFiltro>,
) -> Result<Json<Vec<RegistroMerito>>, AppError> {
    let meritos = state
        .merito_repository
        .listar_por_legajo(filtro.legajo_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(meritos))
}

/// POST /api/meritos — crear mérito
pub async fn crear_merito(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<NuevoMerito>,
) -> Result<(StatusCode, Json<RegistroMerito>), AppError> {
    let merito = state
        .merito_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(merito)))
}

/// PUT /api/meritos/{id} — actualizar mérito
pub async fn actualizar_merito(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    Json(datos): Json<MeritoActualizar>,
) -> Result<Json<RegistroMerito>, AppError> {
    let merito = state
        .merito_repository
        .actualizar(actor.usuario_id, id, &datos)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Mérit0 no encontrado.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(merito))
}

/// DELETE /api/meritos/{id}
pub async fn eliminar_merito(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    state
        .merito_repository
        .eliminar(actor.usuario_id, id)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Mérit0 no encontrado.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Debug, serde::Deserialize)]
pub struct ListarMeritosFiltro {
    pub legajo_id: Uuid,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn filtro_tiene_legajo_id() {
        let f = ListarMeritosFiltro {
            legajo_id: Uuid::new_v4(),
        };
        assert!(!f.legajo_id.is_nil());
    }
}
