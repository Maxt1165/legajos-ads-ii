use axum::{
    routing::{get, post},
    Router,
};
use std::sync::Arc;

use crate::auth::{login::login, logout::logout, session::{me, verificar_sesion}};
use crate::config::app_state::AppState;

/// Rutas públicas (no requieren sesión)
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/auth/login", post(login))
        .route("/api/auth/logout", post(logout))
}

/// Rutas protegidas: todo lo que se agregue aquí pasa por `verificar_sesion`.
pub fn protected_router(state: Arc<AppState>) -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/auth/me", get(me))
        .merge(crate::routes::usuario::router())
        .merge(crate::routes::convocatoria::router())
        .merge(crate::routes::tabla::router())
        .merge(crate::routes::actividad::router())
        .merge(crate::routes::legajo::router())
        .merge(crate::routes::merito::router())
        .merge(crate::routes::documento::router())
        .merge(crate::routes::evaluacion::router())
        .merge(crate::routes::comision::router())
        .merge(crate::routes::validacion::router())
        .merge(crate::routes::item::router())
        .merge(crate::routes::criterio_calificacion::router())
        .merge(crate::routes::resultado::router())
        .layer(axum::middleware::from_fn_with_state(state, verificar_sesion))
}
