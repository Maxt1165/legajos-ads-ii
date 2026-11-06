use axum::{
    routing::{get, post, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::validacion::{
    corregir_observacion, listar_observaciones, listar_validaciones, registrar_observacion,
    validar_documento,
};

// CU06-CU08 — Validaciones y observaciones
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/validaciones", get(listar_validaciones).post(validar_documento))
        .route("/api/observaciones", get(listar_observaciones).post(registrar_observacion))
        .route(
            "/api/observaciones/{id}/corregir",
            put(corregir_observacion),
        )
}
