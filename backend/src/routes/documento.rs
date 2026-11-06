use axum::{
    routing::{delete, get, post},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::documento::{
    eliminar_documento, listar_documentos, subir_documento,
};

// Gestión de documentos/evidencias de un mérito
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/documentos", get(listar_documentos).post(subir_documento))
        .route("/api/documentos/{id}", delete(eliminar_documento))
}
