use axum::{
    routing::{delete, get, post, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::item::{
    actualizar_item, crear_item, eliminar_item, listar_items, obtener_item,
};

// CU13 — CRUD de ítems
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/items", get(listar_items).post(crear_item))
        .route("/api/items/{id}", get(obtener_item).put(actualizar_item).delete(eliminar_item))
}
