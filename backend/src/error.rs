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
            sqlx::Error::Database(db) => {
                // Los triggers de Lesly (scripts 03 y 05) usan SQLSTATE de
                // PostgreSQL para señalizar permisos y reglas incumplidas.
                match db.code().as_deref() {
                    // 42501: violación de privilegio (exigir_sesion, exigir_comision…)
                    Some("42501") => {
                        AppError::Prohibido(mensaje_regla(db.message().to_string()))
                    }
                    // 23514: violación de CHECK o regla de implementación
                    Some("23514") => {
                        let mensaje = match db.constraint() {
                            Some("convocatoria_check") => {
                                "La fecha de cierre debe ser posterior a la fecha de apertura.".into()
                            }
                            Some("convocatoria_check1") => {
                                "Una convocatoria cerrada requiere indicar la fecha de cierre.".into()
                            }
                            Some("convocatoria_check2") => {
                                "Una convocatoria abierta debe tener la fecha de cierre vacía.".into()
                            }
                            _ => mensaje_regla(db.message().to_string()),
                        };
                        AppError::Validacion(mensaje)
                    }
                    Some("P0001") => {
                        AppError::Validacion(mensaje_regla(db.message().to_string()))
                    }
                    Some("23502") | Some("22P02") | Some("22003") | Some("22007") | Some("22008") | Some("22001") => AppError::Validacion("Faltan campos obligatorios o un valor no tiene el formato o rango esperado.".into()),
                    // 42883 / 42P01: función o tabla inexistente (falta aplicar una migración)
                    Some("42883") | Some("42P01") => {
                        AppError::Interno(format!("Objeto de BD ausente: {}", db.message()))
                    }
                    _ => {
                        if db.is_unique_violation() {
                            let mensaje = match db.constraint() {
                                Some("usuario_iddocente_idrol_key") => {
                                    "Ese docente ya tiene una cuenta con ese rol.".into()
                                }
                                Some("usuario_nombreusuario_key") => {
                                    "Ese nombre de usuario ya está en uso.".into()
                                }
                                Some("docente_dni_key") => {
                                    "Ya existe un docente registrado con ese DNI.".into()
                                }
                                Some("docente_correoinstitucional_key") => {
                                    "Ya existe un docente registrado con ese correo institucional.".into()
                                }
                                Some("legajo_iddocente_key") => {
                                    "El docente ya tiene un legajo registrado.".into()
                                }
                                Some("postulacion_idconvocatoria_idlegajo_key") => {
                                    "Este legajo ya fue postulado a la convocatoria seleccionada.".into()
                                }
                                Some("presentacionmerito_idpostulacion_idregistromerito_key") => {
                                    "Este mérito ya fue presentado en esta postulación.".into()
                                }
                                Some("asignacioncomision_idpostulacion_idcomision_key") => {
                                    "Esta postulación ya fue asignada a esa comisión.".into()
                                }
                                Some("validaciondocumento_idpresentacionm_key") => {
                                    "Esta presentación ya tiene una validación registrada; edítala en lugar de crear otra.".into()
                                }
                                Some("observaciondocumental_idvalidacion_key") => {
                                    "Esta validación ya tiene una observación registrada.".into()
                                }
                                Some("subsanacion_idobservaciondocumental_key") => {
                                    "Esta observación ya tiene una subsanación registrada.".into()
                                }
                                Some("subsanacion_idversiondocumento_key") => {
                                    "Esta versión de documento ya fue utilizada en otra subsanación.".into()
                                }
                                Some("versiondocumento_idregistromerito_numeroversion_key") => {
                                    "Ya existe ese número de versión para este mérito.".into()
                                }
                                Some("informeevaluacion_idevaluacionlegajo_version_key") => {
                                    "Ya existe esa versión de informe para esta evaluación.".into()
                                }
                                Some("reclamoevaluacion_idinformeevaluacion_key") => {
                                    "Este informe de evaluación ya tiene un reclamo registrado.".into()
                                }
                                _ => "Ya existe un registro con esos datos.".into(),
                            };
                            AppError::Conflicto(mensaje)
                        } else if db.is_foreign_key_violation() {
                            AppError::Validacion("Una de las referencias indicadas no existe.".into())
                        } else {
                            AppError::Interno(error.to_string())
                        }
                    }
                }
            }
            _ => AppError::Interno(error.to_string()),
        }
    }
}

/// Los mensajes de los triggers vienen en español y son claros para el equipo:
/// se envían tal cual al cliente en lugar del detalle técnico completo.
fn mensaje_regla(mensaje: String) -> String {
    let primera_linea = mensaje.lines().next().unwrap_or("").to_string();
    if primera_linea.is_empty() { mensaje } else { primera_linea }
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
