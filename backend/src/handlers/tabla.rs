use std::sync::Arc;

use axum::{
    extract::{Path, State},
    Extension, Json,
};
use serde::Serialize;
use uuid::Uuid;

use crate::{
    config::app_state::AppState,
    entities::{
        rol::ADMINISTRADOR,
        sesion::UsuarioAutenticado,
        tabla::{Rubro, TablaCalificaciones},
    },
    error::AppError,
};

#[derive(Debug, Serialize)]
pub struct DetalleTabla {
    pub tabla: TablaCalificaciones,
    pub rubros: Vec<Rubro>,
}

/// La tabla publicada debe tener once rubros, máximo total 100 y mínimo 55.
pub fn tabla_publicable(cantidad_rubros: i64, suma: Option<f64>, minimo: f64) -> bool {
    cantidad_rubros == 11
        && (suma.unwrap_or(0.0) - 100.0).abs() < 1e-9
        && (minimo - 55.0).abs() < 1e-9
}

pub async fn listar_tablas(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
) -> Result<Json<Vec<TablaCalificaciones>>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    Ok(Json(state.tabla_repository.listar().await?))
}

pub async fn detalle_tabla(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<Json<DetalleTabla>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    let tabla = state.tabla_repository.obtener(id).await?;
    let rubros = state.tabla_repository.rubros(id).await?;
    Ok(Json(DetalleTabla { tabla, rubros }))
}

pub async fn publicar_tabla(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Path(id): Path<Uuid>,
) -> Result<Json<TablaCalificaciones>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    let tabla = state.tabla_repository.obtener(id).await?;
    if tabla.estado == "Vigente" {
        return Err(AppError::Validacion("La tabla ya está publicada.".into()));
    }
    let (cantidad, suma) = state.tabla_repository.resumen_rubros(id).await?;
    if !tabla_publicable(cantidad, suma, tabla.puntaje_minimo) {
        return Err(AppError::Validacion(
            "La tabla debe conservar once rubros, máximo total 100 y mínimo 55.".into(),
        ));
    }
    let publicada = state
        .tabla_repository
        .publicar(actor.usuario_id, id, &tabla.version)
        .await?;
    Ok(Json(publicada))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn publicable_solo_con_once_rubros_y_total_100() {
        assert!(tabla_publicable(11, Some(100.0), 55.0));
        assert!(!tabla_publicable(10, Some(100.0), 55.0));
        assert!(!tabla_publicable(11, Some(99.5), 55.0));
        assert!(!tabla_publicable(11, Some(100.0), 60.0));
        assert!(!tabla_publicable(11, None, 55.0));
    }
}
