use std::sync::Arc;

use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Extension, Json,
};
use serde::Deserialize;
use uuid::Uuid;

use crate::{
    config::app_state::AppState,
    entities::{
        convocatoria::{Convocatoria, Facultad, NuevaConvocatoria},
        rol::ADMINISTRADOR,
        sesion::UsuarioAutenticado,
    },
    error::AppError,
};

const ESTADOS: [&str; 3] = ["Abierta", "En evaluación", "Cerrada"];
const TIPOS: [&str; 2] = ["Ratificación", "Promoción"];

#[derive(Debug, Deserialize)]
pub struct FiltroConvocatorias {
    pub q: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CambioEstado {
    pub estado: String,
}

pub fn validar_convocatoria(e: &NuevaConvocatoria) -> Result<(), AppError> {
    if e.codigo.is_empty() || e.numero_resolucion_autorizacion.is_empty() {
        return Err(AppError::Validacion("Completa código, facultad, resolución y un período válido.".into()));
    }
    if !TIPOS.contains(&e.tipo_proceso.as_str()) {
        return Err(AppError::Validacion("Tipo de proceso no válido.".into()));
    }
    if e.fecha_apertura > e.fecha_cierre {
        return Err(AppError::Validacion("La fecha de apertura no puede ser posterior al cierre.".into()));
    }
    Ok(())
}

pub async fn listar_convocatorias(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Query(filtro): Query<FiltroConvocatorias>,
) -> Result<Json<Vec<Convocatoria>>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    let q = filtro.q.as_deref().map(str::trim).filter(|s| !s.is_empty());
    Ok(Json(state.convocatoria_repository.listar(q).await?))
}

pub async fn listar_facultades(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
) -> Result<Json<Vec<Facultad>>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    Ok(Json(state.convocatoria_repository.listar_facultades().await?))
}

/// CU14 — registrar una convocatoria nueva
pub async fn crear_convocatoria(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Json(mut entrada): Json<NuevaConvocatoria>,
) -> Result<(StatusCode, Json<Convocatoria>), AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    entrada.codigo = entrada.codigo.trim().to_string();
    entrada.numero_resolucion_autorizacion = entrada.numero_resolucion_autorizacion.trim().to_string();
    validar_convocatoria(&entrada)?;

    // La tabla debe estar vigente y cubrir todo el período de la convocatoria.
    let cubre = state
        .tabla_repository
        .cubre_periodo(entrada.tabla_id, entrada.fecha_apertura, entrada.fecha_cierre)
        .await?;
    if !cubre {
        return Err(AppError::Validacion("Selecciona una tabla vigente que cubra todo el período.".into()));
    }

    let convocatoria = state.convocatoria_repository.crear(actor.usuario_id, &entrada).await?;
    Ok((StatusCode::CREATED, Json(convocatoria)))
}

/// CU14 — cambiar el estado de una convocatoria existente
pub async fn cambiar_estado(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    Json(cambio): Json<CambioEstado>,
) -> Result<Json<Convocatoria>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    if !ESTADOS.contains(&cambio.estado.as_str()) {
        return Err(AppError::Validacion("Estado no válido.".into()));
    }

    let actual = state.convocatoria_repository.obtener(id).await?;
    if actual.estado == cambio.estado {
        return Err(AppError::Validacion("Selecciona un estado diferente para guardar el cambio.".into()));
    }

    let actualizada = state
        .convocatoria_repository
        .cambiar_estado(actor.usuario_id, id, &actual.codigo, &actual.estado, &cambio.estado)
        .await?;
    Ok(Json(actualizada))
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::NaiveDate;

    fn base() -> NuevaConvocatoria {
        NuevaConvocatoria {
            codigo: "2026-II".into(),
            facultad_id: Uuid::new_v4(),
            tipo_proceso: "Ratificación".into(),
            fecha_apertura: NaiveDate::from_ymd_opt(2026, 9, 1).unwrap(),
            fecha_cierre: NaiveDate::from_ymd_opt(2026, 10, 30).unwrap(),
            numero_resolucion_autorizacion: "Resolución 001".into(),
            tabla_id: Uuid::new_v4(),
        }
    }

    #[test]
    fn convocatoria_valida() {
        assert!(validar_convocatoria(&base()).is_ok());
    }

    #[test]
    fn rechaza_periodo_invertido() {
        let mut c = base();
        c.fecha_cierre = NaiveDate::from_ymd_opt(2026, 8, 1).unwrap();
        assert!(validar_convocatoria(&c).is_err());
    }

    #[test]
    fn rechaza_tipo_desconocido() {
        let mut c = base();
        c.tipo_proceso = "Otro".into();
        assert!(validar_convocatoria(&c).is_err());
    }
}
