pub mod actividad;
pub mod auth;
pub mod convocatoria;
pub mod tabla;
pub mod usuario;

use axum::{routing::get, Router};
use std::sync::Arc;

use crate::config::app_state::AppState;

pub fn router(state: Arc<AppState>) -> Router<Arc<AppState>> {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .merge(auth::router())
        .merge(auth::protected_router(state))
}
