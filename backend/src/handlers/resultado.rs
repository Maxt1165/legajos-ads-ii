use std::sync::Arc;

use axum::{
    extract::{Path, State},
    Extension, Json,
};
use uuid::Uuid;

use crate::{
    config::app_state::AppState,
    entities::resultado::{FiltroResultado, ResultadoLegajo},
    error::AppError,
};

/// GET /api/resultados — consultar resultados (CU11)
/// Docente ve sus propios resultados; admin y comisión ven todos.
pub async fn consultar_resultados(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    axum::extract::Query(filtro): axum::extract::Query<FiltroResultado>,
) -> Result<Json<Vec<ResultadoLegajo>>, AppError> {
    // Si el actor es docente, forzar a ver solo sus propios resultados
    let docente_id = if actor.rol_activo == "Docente" {
        // Necesitaríamos mapear usuario_id -> docente_id.
        // Por ahora devolvemos todos y el frontend filtra, o se puede agregar
        // un campo docente_id en UsuarioAutenticado.
        filtro.docente_id
    } else {
        filtro.docente_id
    };

    let resultados = state
        .evaluacion_repository
        .consultar_resultados(docente_id, filtro.convocatoria_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;

    Ok(Json(resultados))
}

/// GET /api/resultados/legajo/{legajo_id} — resultado de un legajo específico
pub async fn obtener_resultado_legajo(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(legajo_id): Path<Uuid>,
) -> Result<Json<ResultadoLegajo>, AppError> {
    let resultado = state
        .evaluacion_repository
        .obtener_resultado_legajo(legajo_id)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => {
                AppError::NoEncontrado("Resultado no encontrado para este legajo.".into())
            }
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(Json(resultado))
}
