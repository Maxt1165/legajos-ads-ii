use axum::{
    routing::{get, post},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::comision::{
    agregar_miembro, crear_comision, listar_comisiones, listar_miembros,
};

// Comisión evaluadora y miembros
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/comisiones", get(listar_comisiones).post(crear_comision))
        .route(
            "/api/comisiones/{id}/miembros",
            get(listar_miembros).post(agregar_miembro),
        )
}
