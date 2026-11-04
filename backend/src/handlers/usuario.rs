use std::sync::Arc;

use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Extension, Json,
};
use serde::Deserialize;
use uuid::Uuid;

use crate::{
    auth::password::hashear,
    config::app_state::AppState,
    entities::{
        docente::Docente,
        rol::{Rol, ADMINISTRADOR, DOCENTE, ROLES_VALIDOS},
        sesion::UsuarioAutenticado,
        usuario::Usuario,
    },
    error::AppError,
    repositories::usuario::DatosUsuario,
};

#[derive(Debug, Deserialize)]
pub struct FiltroUsuarios {
    pub q: Option<String>,
    pub rol: Option<String>,
}

/// Cuerpo de POST /api/admin/usuarios y PUT /api/admin/usuarios/{id}
#[derive(Debug, Deserialize)]
pub struct UsuarioEntrada {
    pub nombre: String,
    pub correo_institucional: String,
    /// Obligatoria al crear; al modificar es opcional (si viene, restablece la contraseña).
    pub password: Option<String>,
    pub roles: Vec<String>,
    #[serde(default = "verdadero")]
    pub activo: bool,
    pub docente_id: Option<Uuid>,
}

fn verdadero() -> bool {
    true
}

pub fn correo_institucional_valido(correo: &str) -> bool {
    match correo.strip_suffix("@unp.edu.pe") {
        Some(local) => !local.is_empty() && !local.contains('@') && !local.contains(char::is_whitespace),
        None => false,
    }
}

pub fn validar_password(password: &str) -> Result<(), AppError> {
    if password.chars().count() < 8 {
        return Err(AppError::Validacion("La contraseña debe tener al menos 8 caracteres.".into()));
    }
    Ok(())
}

/// Reglas de CU12 (las mismas que valida el frontend, ahora también en el servidor).
pub fn validar_entrada(
    entrada: &UsuarioEntrada,
    actor_id: Uuid,
    objetivo_id: Option<Uuid>,
) -> Result<DatosUsuario, AppError> {
    let nombre = entrada.nombre.trim().to_string();
    if nombre.is_empty() {
        return Err(AppError::Validacion("Ingresa el nombre.".into()));
    }

    let correo = entrada.correo_institucional.trim().to_lowercase();
    if !correo_institucional_valido(&correo) {
        return Err(AppError::Validacion("Ingresa un correo institucional @unp.edu.pe.".into()));
    }

    let mut roles: Vec<String> = Vec::new();
    for rol in &entrada.roles {
        if !ROLES_VALIDOS.contains(&rol.as_str()) {
            return Err(AppError::Validacion(format!("Rol no válido: {rol}.")));
        }
        if !roles.contains(rol) {
            roles.push(rol.clone());
        }
    }
    if roles.is_empty() {
        return Err(AppError::Validacion("Asigna al menos un rol.".into()));
    }

    if roles.iter().any(|r| r == DOCENTE) && entrada.docente_id.is_none() {
        return Err(AppError::Validacion(
            "Vincula la cuenta a un docente para habilitar su portal personal.".into(),
        ));
    }

    let es_admin = roles.iter().any(|r| r == ADMINISTRADOR);
    if objetivo_id == Some(actor_id) && (!entrada.activo || !es_admin) {
        return Err(AppError::Validacion(
            "No puedes desactivar tu propia cuenta ni retirar tu rol administrador.".into(),
        ));
    }

    Ok(DatosUsuario {
        nombre,
        correo_institucional: correo,
        activo: entrada.activo,
        docente_id: entrada.docente_id,
        roles,
    })
}

// ---------------------------------------------------------------- handlers

pub async fn listar_usuarios(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Query(filtro): Query<FiltroUsuarios>,
) -> Result<Json<Vec<Usuario>>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    let q = filtro.q.as_deref().map(str::trim).filter(|s| !s.is_empty());
    let rol = filtro.rol.as_deref().filter(|s| !s.is_empty());
    Ok(Json(state.usuario_repository.listar(q, rol).await?))
}

pub async fn listar_roles(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
) -> Result<Json<Vec<Rol>>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    Ok(Json(state.usuario_repository.listar_roles().await?))
}

pub async fn listar_docentes(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
) -> Result<Json<Vec<Docente>>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    Ok(Json(state.usuario_repository.listar_docentes().await?))
}

pub async fn crear_usuario(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Json(entrada): Json<UsuarioEntrada>,
) -> Result<(StatusCode, Json<Usuario>), AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    let datos = validar_entrada(&entrada, actor.usuario_id, None)?;

    let password = entrada
        .password
        .ok_or_else(|| AppError::Validacion("Asigna una contraseña inicial.".into()))?;
    validar_password(&password)?;
    let hash = hashear(password).await?;

    let usuario = state.usuario_repository.crear(actor.usuario_id, &datos, &hash).await?;
    Ok((StatusCode::CREATED, Json(usuario)))
}

pub async fn actualizar_usuario(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Path(id): Path<Uuid>,
    Json(entrada): Json<UsuarioEntrada>,
) -> Result<Json<Usuario>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    let datos = validar_entrada(&entrada, actor.usuario_id, Some(id))?;

    let nuevo_hash = match entrada.password {
        Some(password) if !password.is_empty() => {
            validar_password(&password)?;
            Some(hashear(password).await?)
        }
        _ => None,
    };

    let usuario = state
        .usuario_repository
        .actualizar(actor.usuario_id, id, &datos, nuevo_hash.as_deref())
        .await?;
    Ok(Json(usuario))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn entrada(correo: &str, roles: &[&str], docente: Option<Uuid>) -> UsuarioEntrada {
        UsuarioEntrada {
            nombre: "Ana Torres".into(),
            correo_institucional: correo.into(),
            password: None,
            roles: roles.iter().map(|r| r.to_string()).collect(),
            activo: true,
            docente_id: docente,
        }
    }

    #[test]
    fn correo_debe_ser_institucional() {
        assert!(correo_institucional_valido("atorres@unp.edu.pe"));
        assert!(!correo_institucional_valido("atorres@gmail.com"));
        assert!(!correo_institucional_valido("@unp.edu.pe"));
        assert!(!correo_institucional_valido("a b@unp.edu.pe"));
    }

    #[test]
    fn rol_docente_exige_docente_vinculado() {
        let actor = Uuid::new_v4();
        assert!(validar_entrada(&entrada("a@unp.edu.pe", &["Docente"], None), actor, None).is_err());
        assert!(validar_entrada(&entrada("a@unp.edu.pe", &["Docente"], Some(Uuid::new_v4())), actor, None).is_ok());
    }

    #[test]
    fn exige_al_menos_un_rol_valido() {
        let actor = Uuid::new_v4();
        assert!(validar_entrada(&entrada("a@unp.edu.pe", &[], None), actor, None).is_err());
        assert!(validar_entrada(&entrada("a@unp.edu.pe", &["Superusuario"], None), actor, None).is_err());
    }

    #[test]
    fn no_puede_quitarse_su_propio_rol_administrador() {
        let yo = Uuid::new_v4();
        let e = entrada("a@unp.edu.pe", &["Comisión de Evaluación"], None);
        assert!(validar_entrada(&e, yo, Some(yo)).is_err());
        assert!(validar_entrada(&e, yo, Some(Uuid::new_v4())).is_ok());
    }
}
