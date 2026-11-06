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
    entities::item::{ItemActualizar, ItemEntrada, Item},
    error::AppError,
};

/// GET /api/items?rubro_id= — listar ítems de un rubro
pub async fn listar_items(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    axum::extract::Query(filtro): axum::extract::Query<ListarItemsFiltro>,
) -> Result<Json<Vec<Item>>, AppError> {
    let items = state
        .item_repository
        .listar_por_rubro(filtro.rubro_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(items))
}

/// GET /api/items/{id}
pub async fn obtener_item(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<Json<Item>, AppError> {
    let item = state
        .item_repository
        .obtener(id)
        .await
        .map_err(|_| AppError::NoEncontrado("Ítem no encontrado.".into()))?;
    Ok(Json(item))
}

/// POST /api/items — crear ítem
pub async fn crear_item(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<ItemEntrada>,
) -> Result<(StatusCode, Json<Item>), AppError> {
    let item = state
        .item_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(item)))
}

/// PUT /api/items/{id} — actualizar ítem
pub async fn actualizar_item(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    Json(datos): Json<ItemActualizar>,
) -> Result<Json<Item>, AppError> {
    let item = state
        .item_repository
        .actualizar(actor.usuario_id, id, &datos)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Ítem no encontrado.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(item))
}

/// DELETE /api/items/{id}
pub async fn eliminar_item(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    state
        .item_repository
        .eliminar(actor.usuario_id, id)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Ítem no encontrado.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Debug, serde::Deserialize)]
pub struct ListarItemsFiltro {
    pub rubro_id: Uuid,
}
