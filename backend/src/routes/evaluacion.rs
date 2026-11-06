use axum::{
    routing::{get, post, put},
    Router,
};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::evaluacion::{
    asignar_puntaje, cambiar_estado_evaluacion, crear_evaluacion, listar_evaluaciones,
    listar_puntajes, obtener_evaluacion_por_legajo,
};

// CU05-CU07 — Evaluación y puntajes
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/evaluaciones", get(listar_evaluaciones).post(crear_evaluacion))
        .route(
            "/api/evaluaciones/legajo/{legajo_id}",
            get(obtener_evaluacion_por_legajo),
        )
        .route("/api/evaluaciones/{id}/puntaje", put(asignar_puntaje))
        .route("/api/evaluaciones/{id}/puntajes", get(listar_puntajes))
        .route("/api/evaluaciones/{id}/estado", put(cambiar_estado_evaluacion))
}
