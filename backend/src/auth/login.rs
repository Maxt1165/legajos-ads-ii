use std::sync::Arc;

use axum::{extract::State, http::HeaderMap, Json};
use axum_extra::extract::cookie::{Cookie, CookieJar, SameSite};
use chrono::{Duration, Utc};
use rand::{rngs::OsRng, RngCore};
use serde::Deserialize;
use serde_json::{json, Value};

use crate::{
    auth::{
        password::verificar,
        session::{hash_token, COOKIE_SESION},
    },
    config::app_state::AppState,
    error::AppError,
};

#[derive(Debug, Deserialize)]
pub struct LoginDatos {
    pub correo: String,
    pub password: String,
    /// "Recuérdame": cookie persistente de 30 días en vez de cookie de sesión.
    #[serde(default)]
    pub recordar: bool,
    /// Opcional: rol con el que entrar. En el modelo nuevo la cuenta tiene un
    /// solo rol; solo se acepta si coincide con el de la cuenta.
    pub rol: Option<String>,
}

fn ip_cliente(headers: &HeaderMap) -> String {
    // Solo confiable si el servidor está detrás de un proxy propio que fija estas cabeceras.
    headers
        .get("x-forwarded-for")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.split(',').next())
        .map(|v| v.trim().to_string())
        .or_else(|| {
            headers
                .get("x-real-ip")
                .and_then(|v| v.to_str().ok())
                .map(|v| v.trim().to_string())
        })
        .unwrap_or_else(|| "desconocida".to_string())
}

/// POST /api/auth/login  (CU00 - Iniciar sesión)
///
/// La identidad puede ser el nombreUsuario de la cuenta o el correo
/// institucional del docente vinculado (el correo vive en app.Docente).
pub async fn login(
    State(state): State<Arc<AppState>>,
    jar: CookieJar,
    headers: HeaderMap,
    Json(datos): Json<LoginDatos>,
) -> Result<(CookieJar, Json<Value>), AppError> {
    if !state.login_rate_limiter.permitido(&ip_cliente(&headers)).await {
        return Err(AppError::DemasiadosIntentos);
    }

    let identidad = datos.correo.trim().to_lowercase();
    if identidad.is_empty() || datos.password.is_empty() {
        return Err(AppError::Validacion("Ingresa tu usuario y tu contraseña.".into()));
    }

    // Mismo error para "usuario no existe" y "contraseña incorrecta".
    let cuenta = state
        .sesion_repository
        .credenciales_por_identidad(&identidad)
        .await?
        .ok_or(AppError::NoAutenticado)?;

    if !cuenta.activo || !verificar(datos.password, cuenta.contrasena_hash.clone()).await {
        return Err(AppError::NoAutenticado);
    }

    if let Some(rol_solicitado) = datos.rol.as_deref() {
        if rol_solicitado != cuenta.rol {
            return Err(AppError::Prohibido(format!(
                "La cuenta no tiene el rol solicitado ({rol_solicitado})."
            )));
        }
    }
    let rol_activo = cuenta.rol.clone();

    // Token aleatorio de 256 bits; al cliente va el token, a la BD solo su hash.
    let mut bytes = [0u8; 32];
    OsRng.fill_bytes(&mut bytes);
    let token = hex::encode(bytes);

    let duracion = if datos.recordar { Duration::days(30) } else { Duration::hours(12) };
    state
        .sesion_repository
        .crear(cuenta.id, &hash_token(&token), datos.recordar, Utc::now() + duracion)
        .await?;

    let es_produccion = std::env::var("COOKIE_SECURE")
        .map(|v| v == "true" || v == "1")
        .unwrap_or(false);

    let mut cookie = Cookie::build((COOKIE_SESION, token))
        .http_only(true)
        .secure(es_produccion)
        .same_site(if es_produccion { SameSite::None } else { SameSite::Lax })
        .partitioned(es_produccion)
        .path("/");
    if datos.recordar {
        cookie = cookie.max_age(time::Duration::days(30));
    }

    Ok((
        jar.add(cookie.build()),
        Json(json!({
            "usuario": { "id": cuenta.id, "nombre": cuenta.nombre },
            "rol_activo": rol_activo,
            "roles": [rol_activo],
        })),
    ))
}
