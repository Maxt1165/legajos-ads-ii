use axum::{
    routing::{delete, get, post, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::merito::{
    actualizar_merito, crear_merito, eliminar_merito, listar_meritos,
};

// CU02 — Méritos del legajo
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/meritos", get(listar_meritos).post(crear_merito))
        .route("/api/meritos/{id}", put(actualizar_merito).delete(eliminar_merito))
}
