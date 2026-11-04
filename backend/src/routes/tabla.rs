use axum::{
    routing::{get, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::tabla::{detalle_tabla, listar_tablas, publicar_tabla};

// CU13 — Configurar la Tabla de Calificaciones (primera parte: consulta y publicación)
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/admin/tablas", get(listar_tablas))
        .route("/api/admin/tablas/{id}", get(detalle_tabla))
        .route("/api/admin/tablas/{id}/publicar", put(publicar_tabla))
}
