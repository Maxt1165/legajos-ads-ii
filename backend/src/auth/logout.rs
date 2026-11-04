use std::sync::Arc;

use axum::{extract::State, http::StatusCode};
use axum_extra::extract::cookie::{Cookie, CookieJar};

use crate::{
    auth::session::{hash_token, COOKIE_SESION},
    config::app_state::AppState,
    error::AppError,
};

/// POST /api/auth/logout — cierra la sesión en la BD y borra la cookie.
pub async fn logout(
    State(state): State<Arc<AppState>>,
    jar: CookieJar,
) -> Result<(CookieJar, StatusCode), AppError> {
    if let Some(cookie) = jar.get(COOKIE_SESION) {
        state.sesion_repository.cerrar(&hash_token(cookie.value())).await?;
    }
    let mut quitar = Cookie::new(COOKIE_SESION, "");
    quitar.set_path("/");
    Ok((jar.remove(quitar), StatusCode::NO_CONTENT))
}
