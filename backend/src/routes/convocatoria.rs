use axum::{
    routing::{get, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::convocatoria::{
    cambiar_estado, crear_convocatoria, listar_convocatorias, listar_facultades,
};

// CU14 — Administrar procesos de evaluación (convocatorias)
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/admin/convocatorias", get(listar_convocatorias).post(crear_convocatoria))
        .route("/api/admin/convocatorias/{id}/estado", put(cambiar_estado))
        .route("/api/admin/facultades", get(listar_facultades))
}
