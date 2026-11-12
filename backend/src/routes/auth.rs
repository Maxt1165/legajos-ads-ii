use axum::{
    routing::{get, post},
    Router,
};
use std::sync::Arc;

use crate::auth::{login::login, logout::logout, session::me};
use crate::config::app_state::AppState;

/// Rutas públicas (no requieren sesión)
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/auth/login", post(login))
        .route("/api/auth/logout", post(logout))
}

/// Rutas protegidas: SIN capa propia. El middleware `verificar_sesion` se
/// aplica en `routes/mod.rs` sobre el conjunto completo, porque si se aplica
/// aquí y luego se hace `merge`, las rutas añadidas después quedan sin él.
pub fn protected_router() -> Router<Arc<AppState>> {
    Router::new().route("/api/auth/me", get(me))
}
