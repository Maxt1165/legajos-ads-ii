use axum::{
    routing::{delete, get, patch, post},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::legajo::{
    cambiar_estado_legajo, crear_legajo, eliminar_legajo, listar_legajos, obtener_legajo,
};

// CU01 — Legajos del docente
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/legajos", get(listar_legajos).post(crear_legajo))
        .route("/api/legajos/{id}", get(obtener_legajo).delete(eliminar_legajo))
        .route("/api/legajos/{id}/estado", patch(cambiar_estado_legajo))
}
