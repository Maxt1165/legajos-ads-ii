use std::sync::Arc;

use axum::{
    extract::{Query, State},
    Extension, Json,
};
use serde::Deserialize;

use crate::{
    config::app_state::AppState,
    entities::{
        actividad::RegistroActividad,
        rol::{ADMINISTRADOR, COMISION},
        sesion::UsuarioAutenticado,
    },
    error::AppError,
};

#[derive(Debug, Deserialize)]
pub struct FiltroActividad {
    pub q: Option<String>,
}

/// RF19 — El administrador ve todas las operaciones; la comisión, solo las suyas;
/// el docente no tiene acceso (igual que `canAccess` del frontend).
pub async fn listar_actividad(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Query(filtro): Query<FiltroActividad>,
) -> Result<Json<Vec<RegistroActividad>>, AppError> {
    let solo_usuario = match actor.rol_activo.as_str() {
        ADMINISTRADOR => None,
        COMISION => Some(actor.usuario_id),
        _ => return Err(AppError::Prohibido("No tienes permiso para consultar la actividad.".into())),
    };
    let q = filtro.q.as_deref().map(str::trim).filter(|s| !s.is_empty());
    Ok(Json(state.actividad_repository.listar(solo_usuario, q).await?))
}
