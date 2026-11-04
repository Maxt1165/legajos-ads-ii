use axum::{
    routing::{get, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::usuario::{
    actualizar_usuario, crear_usuario, listar_docentes, listar_roles, listar_usuarios,
};

// CU12 — Administrar usuarios y asignar roles
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/admin/usuarios", get(listar_usuarios).post(crear_usuario))
        .route("/api/admin/usuarios/{id}", put(actualizar_usuario))
        .route("/api/admin/roles", get(listar_roles))
        .route("/api/admin/docentes", get(listar_docentes))
}
