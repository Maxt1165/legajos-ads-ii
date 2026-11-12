pub mod auth;
pub mod usuario;

use axum::{routing::get, Router};
use std::sync::Arc;

use crate::config::app_state::AppState;

/// FASE 1 de la migración al modelo de BD de Lesly (scripts 00-05):
/// solo auth + administración de usuarios están activos. Los demás módulos
/// (legajo, merito, evaluación, etc.) se portan por fases: sus archivos
/// siguen en src/ pero fuera de compilación hasta adaptarlos al modelo nuevo.
pub fn router(state: Arc<AppState>) -> Router<Arc<AppState>> {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .merge(auth::router())
        .merge(auth::protected_router(state).merge(usuario::router()))
}
