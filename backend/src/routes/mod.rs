pub mod actividad;
pub mod auth;
pub mod comision;
pub mod convocatoria;
pub mod criterio_calificacion;
pub mod documento;
pub mod evaluacion;
pub mod item;
pub mod legajo;
pub mod merito;
pub mod resultado;
pub mod tabla;
pub mod usuario;
pub mod validacion;

use axum::{routing::get, Router};
use std::sync::Arc;

use crate::config::app_state::AppState;

pub fn router(state: Arc<AppState>) -> Router<Arc<AppState>> {
    Router::new()
        .route("/health", get(|| async { "ok" }))
        .merge(auth::router())
        .merge(auth::protected_router(state))
}
