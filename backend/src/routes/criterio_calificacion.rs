use axum::{
    routing::{delete, get, post, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::criterio_calificacion::{
    actualizar_criterio, crear_criterio, eliminar_criterio, listar_criterios, obtener_criterio,
};

// CU13 — CRUD de criterios de calificación
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route(
            "/api/criterios-calificacion",
            get(listar_criterios).post(crear_criterio),
        )
        .route(
            "/api/criterios-calificacion/{id}",
            get(obtener_criterio).put(actualizar_criterio).delete(eliminar_criterio),
        )
}
