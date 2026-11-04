use axum::{routing::get, Router};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::actividad::listar_actividad;

// RF19 — Registro de actividad
pub fn router() -> Router<Arc<AppState>> {
    Router::new().route("/api/actividad", get(listar_actividad))
}
