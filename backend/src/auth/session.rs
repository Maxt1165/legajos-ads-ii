use std::sync::Arc;

use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
    Extension, Json,
};
use axum_extra::extract::cookie::CookieJar;
use sha2::{Digest, Sha256};

use crate::{config::app_state::AppState, entities::sesion::UsuarioAutenticado, error::AppError};

pub const COOKIE_SESION: &str = "legajos_session";

/// En la BD solo se guarda el hash del token (dentro de `detallesTecnicos`);
/// si se filtra la BD, los tokens no sirven.
pub fn hash_token(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

/// Middleware: exige sesión vigente y deja al usuario disponible para los handlers.
pub async fn verificar_sesion(
    State(state): State<Arc<AppState>>,
    jar: CookieJar,
    mut request: Request,
    next: Next,
) -> Result<Response, AppError> {
    let token = jar
        .get(COOKIE_SESION)
        .map(|c| c.value().to_string())
        .ok_or(AppError::NoAutenticado)?;

    let usuario = state
        .sesion_repository
        .usuario_por_token(&hash_token(&token))
        .await?
        .ok_or(AppError::NoAutenticado)?;

    request.extensions_mut().insert(usuario);
    Ok(next.run(request).await)
}

/// GET /api/auth/me — el frontend lo usa para restaurar la sesión (SessionGateway.restore).
pub async fn me(Extension(usuario): Extension<UsuarioAutenticado>) -> Json<UsuarioAutenticado> {
    Json(usuario)
}
