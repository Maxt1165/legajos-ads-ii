use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;

/// Un solo tipo de error para toda la API.
/// Los handlers devuelven `Result<_, AppError>` y el `?` convierte los errores de sqlx.
#[derive(Debug)]
pub enum AppError {
    NoAutenticado,
    Prohibido(String),
    NoEncontrado(String),
    Conflicto(String),
    Validacion(String),
    DemasiadosIntentos,
    Interno(String),
}

impl From<sqlx::Error> for AppError {
    fn from(error: sqlx::Error) -> Self {
        match &error {
            sqlx::Error::RowNotFound => {
                AppError::NoEncontrado("No se encontró el registro solicitado.".into())
            }
            sqlx::Error::Database(db) if db.is_unique_violation() => {
                let mensaje = match db.constraint() {
                    Some("uq_usuario_correo") => "El correo ya pertenece a otro usuario.",
                    Some("uq_usuario_docente") => "Ese docente ya tiene una cuenta vinculada.",
                    Some("uq_convocatoria_codigo") => "Ya existe esa convocatoria para la facultad.",
                    _ => "Ya existe un registro con esos datos.",
                };
                AppError::Conflicto(mensaje.into())
            }
            sqlx::Error::Database(db) if db.is_foreign_key_violation() => {
                AppError::Validacion("Una de las referencias indicadas no existe.".into())
            }
            _ => AppError::Interno(error.to_string()),
        }
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (estado, mensaje) = match self {
            AppError::NoAutenticado => (StatusCode::UNAUTHORIZED, "Credenciales o sesión no válidas.".to_string()),
            AppError::Prohibido(m) => (StatusCode::FORBIDDEN, m),
            AppError::NoEncontrado(m) => (StatusCode::NOT_FOUND, m),
            AppError::Conflicto(m) => (StatusCode::CONFLICT, m),
            AppError::Validacion(m) => (StatusCode::UNPROCESSABLE_ENTITY, m),
            AppError::DemasiadosIntentos => (
                StatusCode::TOO_MANY_REQUESTS,
                "Demasiados intentos. Intenta de nuevo en 15 minutos.".to_string(),
            ),
            AppError::Interno(detalle) => {
                // El detalle técnico se queda en el log; al cliente solo un mensaje genérico.
                eprintln!("Error interno: {detalle}");
                (StatusCode::INTERNAL_SERVER_ERROR, "Error interno del servidor.".to_string())
            }
        };
        (estado, Json(json!({ "error": mensaje }))).into_response()
    }
}
