pub mod auth;
pub mod usuario;

use axum::{routing::get, Router};
use std::sync::Arc;

use crate::auth::session::verificar_sesion;
use crate::config::app_state::AppState;

/// Rutas del esquema actual, protegidas por sesión.
pub fn router(state: Arc<AppState>) -> Router<Arc<AppState>> {
    // Rutas protegidas: el middleware se aplica UNA vez sobre el conjunto,
    // después de unir todas las rutas que lo requieren.
    let protegidas = auth::protected_router()
        .merge(usuario::router())
        .merge(crate::api::router())
        .layer(axum::middleware::from_fn_with_state(
            state.clone(),
            verificar_sesion,
        ));

    Router::new()
        .route("/health", get(|| async { "ok" }))
        .merge(auth::router())
        .merge(protegidas)
}
