use std::sync::Arc;

use axum::{
    extract::{Path, State},
    http::StatusCode,
    Extension, Json,
};
use sqlx;
use uuid::Uuid;

use crate::{
    config::app_state::AppState,
    entities::documento::{NuevoDocumento, VersionDocumento},
    error::AppError,
};

/// GET /api/documentos?merito_id= — listar versiones de documento de un mérito
pub async fn listar_documentos(
    State(state): State<Arc<AppState>>,
    Extension(_actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    axum::extract::Query(filtro): axum::extract::Query<ListarDocumentosFiltro>,
) -> Result<Json<Vec<VersionDocumento>>, AppError> {
    let documentos = state
        .documento_repository
        .listar_por_merito(filtro.merito_id)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok(Json(documentos))
}

/// POST /api/documentos — subir versión de documento
pub async fn subir_documento(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Json(datos): Json<NuevoDocumento>,
) -> Result<(StatusCode, Json<VersionDocumento>), AppError> {
    let doc = state
        .documento_repository
        .crear(actor.usuario_id, &datos)
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?;
    Ok((StatusCode::CREATED, Json(doc)))
}

/// DELETE /api/documentos/{id}
pub async fn eliminar_documento(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<crate::entities::sesion::UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    state
        .documento_repository
        .eliminar(actor.usuario_id, id)
        .await
        .map_err(|e| match e {
            sqlx::Error::RowNotFound => AppError::NoEncontrado("Documento no encontrado.".into()),
            _ => AppError::Interno(e.to_string()),
        })?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Debug, serde::Deserialize)]
pub struct ListarDocumentosFiltro {
    pub merito_id: Uuid,
}
