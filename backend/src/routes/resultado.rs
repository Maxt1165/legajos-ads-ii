use axum::{routing::get, Router};
use std::sync::Arc;

use crate::config::app_state::AppState;
use crate::handlers::resultado::{consultar_resultados, obtener_resultado_legajo};

// CU11 — Consulta de resultados
pub fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/api/resultados", get(consultar_resultados))
        .route("/api/resultados/legajo/{legajo_id}", get(obtener_resultado_legajo))
}
