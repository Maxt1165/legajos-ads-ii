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
        .merge(
            auth::protected_router(state)
                .merge(crate::routes::legajo::router())
                .merge(crate::routes::merito::router())
                .merge(crate::routes::documento::router())
                .merge(crate::routes::evaluacion::router())
                .merge(crate::routes::comision::router())
                .merge(crate::routes::validacion::router())
                .merge(crate::routes::item::router())
                .merge(crate::routes::criterio_calificacion::router())
                .merge(crate::routes::resultado::router())
                .merge(crate::routes::usuario::router())
                .merge(crate::routes::convocatoria::router())
                .merge(crate::routes::tabla::router())
                .merge(crate::routes::actividad::router()),
        )
}
