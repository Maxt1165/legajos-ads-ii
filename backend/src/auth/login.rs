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
    entities::rol::{ADMINISTRADOR, COMISION, DOCENTE},
    error::AppError,
};

#[derive(Debug, Deserialize)]
pub struct LoginDatos {
    pub correo: String,
    pub password: String,
    /// "Recuérdame": cookie persistente de 30 días en vez de cookie de sesión.
    #[serde(default)]
    pub recordar: bool,
    /// Opcional: rol con el que entrar (debe estar asignado al usuario).
    pub rol: Option<String>,
}

/// Rol con el que se abre la sesión: el solicitado (si lo tiene) o, por defecto,
/// Administrador > Comisión de Evaluación > Docente.
pub fn elegir_rol(roles: &[String], solicitado: Option<&str>) -> Option<String> {
    if let Some(rol) = solicitado {
        return roles.iter().find(|r| r.as_str() == rol).cloned();
    }
    [ADMINISTRADOR, COMISION, DOCENTE]
        .iter()
        .find_map(|preferido| roles.iter().find(|r| r.as_str() == *preferido).cloned())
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
pub async fn login(
    State(state): State<Arc<AppState>>,
    jar: CookieJar,
    headers: HeaderMap,
    Json(datos): Json<LoginDatos>,
) -> Result<(CookieJar, Json<Value>), AppError> {
    if !state.login_rate_limiter.permitido(&ip_cliente(&headers)).await {
        return Err(AppError::DemasiadosIntentos);
    }

    let correo = datos.correo.trim().to_lowercase();
    if correo.is_empty() || datos.password.is_empty() {
        return Err(AppError::Validacion("Ingresa tu correo y tu contraseña.".into()));
    }

    // Mismo error para "usuario no existe" y "contraseña incorrecta".
    let cuenta = state
        .sesion_repository
        .credenciales_por_correo(&correo)
        .await?
        .ok_or(AppError::NoAutenticado)?;

    if !cuenta.activo || !verificar(datos.password, cuenta.password_hash.clone()).await {
        return Err(AppError::NoAutenticado);
    }

    let rol_activo = elegir_rol(&cuenta.roles, datos.rol.as_deref()).ok_or_else(|| {
        AppError::Prohibido("La cuenta no tiene un rol asignado para ingresar.".into())
    })?;

    // Token aleatorio de 256 bits; al cliente va el token, a la BD solo su hash.
    let mut bytes = [0u8; 32];
    OsRng.fill_bytes(&mut bytes);
    let token = hex::encode(bytes);

    let duracion = if datos.recordar { Duration::days(30) } else { Duration::hours(12) };
    state
        .sesion_repository
        .crear(cuenta.id, &hash_token(&token), &rol_activo, datos.recordar, Utc::now() + duracion)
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
            "roles": cuenta.roles,
        })),
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn roles(r: &[&str]) -> Vec<String> {
        r.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn rol_por_defecto_prioriza_administrador_luego_comision() {
        assert_eq!(elegir_rol(&roles(&["Docente", "Administrador"]), None).as_deref(), Some("Administrador"));
        assert_eq!(elegir_rol(&roles(&["Docente", "Comisión de Evaluación"]), None).as_deref(), Some("Comisión de Evaluación"));
        assert_eq!(elegir_rol(&roles(&["Docente"]), None).as_deref(), Some("Docente"));
    }

    #[test]
    fn rol_solicitado_debe_estar_asignado() {
        assert_eq!(elegir_rol(&roles(&["Docente"]), Some("Administrador")), None);
        assert_eq!(elegir_rol(&roles(&["Docente", "Administrador"]), Some("Docente")).as_deref(), Some("Docente"));
    }
}
