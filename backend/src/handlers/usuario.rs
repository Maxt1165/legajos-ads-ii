use std::sync::Arc;

use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Extension, Json,
};
use serde::Deserialize;

use crate::{
    auth::password::hashear,
    config::app_state::AppState,
    entities::{
        docente::Docente,
        rol::{Rol, ADMINISTRADOR, COMISION, DOCENTE, ROLES_VALIDOS},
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

/// Cuerpo de POST /api/admin/usuarios y PUT /api/admin/usuarios/{id}.
///
/// El modelo nuevo (app.Usuario) tiene UN solo rol por cuenta. Aceptamos
/// `rol` y, por compatibilidad con el contrato anterior, `roles` (array);
/// en ese caso se toma el primero válido con la prioridad de siempre:
/// Administrador > Comisión de Evaluación > Docente.
#[derive(Debug, Deserialize)]
pub struct UsuarioEntrada {
    /// Antes se llamaba `correo_institucional`; el alias mantiene la
    /// compatibilidad mientras el frontend migra al campo nuevo.
    #[serde(alias = "correo_institucional")]
    pub nombre_usuario: String,
    /// Obligatoria al crear; al modificar es opcional (si viene, restablece la contraseña).
    pub password: Option<String>,
    pub rol: Option<String>,
    pub roles: Option<Vec<String>>,
    #[serde(default = "verdadero")]
    pub activo: bool,
    pub docente_id: Option<i32>,
}

fn verdadero() -> bool {
    true
}

/// El nombreUsuario es la identidad de acceso: suele ser el correo
/// institucional, pero se acepta cualquier identificador sin espacios.
pub fn nombre_usuario_valido(valor: &str) -> bool {
    match valor.strip_suffix("@unp.edu.pe") {
        Some(correo) => !correo.is_empty() && !correo.contains('@') && !correo.contains(char::is_whitespace),
        // Identificador sin correo: aceptado si no tiene espacios ni '@'.
        None => !valor.is_empty() && !valor.contains('@') && !valor.contains(char::is_whitespace),
    }
}

pub fn validar_password(password: &str) -> Result<(), AppError> {
    if password.chars().count() < 8 {
        return Err(AppError::Validacion("La contraseña debe tener al menos 8 caracteres.".into()));
    }
    Ok(())
}

fn elegir_rol(entrada: &UsuarioEntrada) -> Result<String, AppError> {
    if let Some(rol) = entrada.rol.as_deref().map(str::trim).filter(|r| !r.is_empty()) {
        if !ROLES_VALIDOS.contains(&rol) {
            return Err(AppError::Validacion(format!("Rol no válido: {rol}.")));
        }
        return Ok(rol.to_string());
    }
    let roles = entrada.roles.as_deref().unwrap_or(&[]);
    // Prioridad del contrato: Administrador > Comisión > Docente.
    for preferido in [ADMINISTRADOR, COMISION, DOCENTE] {
        if roles.iter().any(|r| r == preferido) {
            return Ok(preferido.to_string());
        }
    }
    if let Some(invalido) = roles.iter().find(|r| !ROLES_VALIDOS.contains(&r.as_str())) {
        return Err(AppError::Validacion(format!("Rol no válido: {invalido}.")));
    }
    Err(AppError::Validacion("Asigna al menos un rol.".into()))
}

/// Reglas de CU12 (las mismas que valida el frontend, ahora también en el servidor).
pub fn validar_entrada(
    entrada: &UsuarioEntrada,
    actor: &UsuarioAutenticado,
    objetivo_id: Option<i32>,
) -> Result<DatosUsuario, AppError> {
    let nombre_usuario = entrada.nombre_usuario.trim().to_lowercase();
    if !nombre_usuario_valido(&nombre_usuario) {
        return Err(AppError::Validacion(
            "Ingresa un usuario válido (por ejemplo, un correo @unp.edu.pe, sin espacios).".into(),
        ));
    }

    let rol = elegir_rol(entrada)?;
    let es_administrador = rol == ADMINISTRADOR;

    if rol == DOCENTE && entrada.docente_id.is_none() {
        return Err(AppError::Validacion(
            "Vincula la cuenta a un docente para habilitar su portal personal.".into(),
        ));
    }

    if objetivo_id == Some(actor.usuario_id) && (!entrada.activo || !es_administrador) {
        return Err(AppError::Validacion(
            "No puedes desactivar tu propia cuenta ni quitarte tu rol de administrador.".into(),
        ));
    }

    Ok(DatosUsuario {
        nombre_usuario,
        rol,
        es_administrador,
        activo: entrada.activo,
        docente_id: entrada.docente_id,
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
    let datos = validar_entrada(&entrada, &actor, None)?;

    let password = entrada
        .password
        .ok_or_else(|| AppError::Validacion("Asigna una contraseña inicial.".into()))?;
    validar_password(&password)?;
    let hash = hashear(password).await?;

    let usuario = state.usuario_repository.crear(&actor, &datos, &hash).await?;
    Ok((StatusCode::CREATED, Json(usuario)))
}

pub async fn actualizar_usuario(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Path(id): Path<i32>,
    Json(entrada): Json<UsuarioEntrada>,
) -> Result<Json<Usuario>, AppError> {
    actor.exigir_rol(ADMINISTRADOR)?;
    let datos = validar_entrada(&entrada, &actor, Some(id))?;

    let nuevo_hash = match entrada.password {
        Some(password) if !password.is_empty() => {
            validar_password(&password)?;
            Some(hashear(password).await?)
        }
        _ => None,
    };

    let usuario = state
        .usuario_repository
        .actualizar(&actor, id, &datos, nuevo_hash.as_deref())
        .await?;
    Ok(Json(usuario))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn entrada(nombre_usuario: &str, rol: Option<&str>, roles: &[&str], docente: Option<i32>) -> UsuarioEntrada {
        UsuarioEntrada {
            nombre_usuario: nombre_usuario.into(),
            password: None,
            rol: rol.map(|r| r.to_string()),
            roles: Some(roles.iter().map(|r| r.to_string()).collect()),
            activo: true,
            docente_id: docente,
        }
    }

    fn actor() -> UsuarioAutenticado {
        UsuarioAutenticado {
            usuario_id: 1,
            sesion_id: 1,
            nombre: "Admin".into(),
            rol_activo: ADMINISTRADOR.into(),
            es_administrador: true,
            docente_id: None,
        }
    }

    #[test]
    fn usuario_debe_ser_institucional_si_es_correo() {
        assert!(nombre_usuario_valido("atorres@unp.edu.pe"));
        assert!(!nombre_usuario_valido("atorres@gmail.com"));
        assert!(!nombre_usuario_valido("@unp.edu.pe"));
        assert!(!nombre_usuario_valido("a b@unp.edu.pe"));
        // Identificador sin correo también se acepta
        assert!(nombre_usuario_valido("atorres"));
        assert!(!nombre_usuario_valido(""));
    }

    #[test]
    fn rol_docente_exige_docente_vinculado() {
        assert!(validar_entrada(&entrada("a@unp.edu.pe", Some(DOCENTE), &[], None), &actor(), None).is_err());
        assert!(validar_entrada(&entrada("a@unp.edu.pe", Some(DOCENTE), &[], Some(3)), &actor(), None).is_ok());
    }

    #[test]
    fn roles_array_compatibilidad_prioridad() {
        // Con array, se toma el de mayor prioridad (Administrador) y no exige docente.
        let e = entrada("a@unp.edu.pe", None, &["Docente", "Administrador"], None);
        assert!(validar_entrada(&e, &actor(), None).is_ok());
        assert_eq!(elegir_rol(&e).unwrap(), ADMINISTRADOR);
        let e = entrada("a@unp.edu.pe", None, &["Docente", COMISION], None);
        assert_eq!(elegir_rol(&e).unwrap(), COMISION);
    }

    #[test]
    fn exige_al_menos_un_rol_valido() {
        let e = entrada("a@unp.edu.pe", None, &[], None);
        assert!(validar_entrada(&e, &actor(), None).is_err());
        let e = entrada("a@unp.edu.pe", None, &["Superusuario"], None);
        assert!(validar_entrada(&e, &actor(), None).is_err());
    }

    #[test]
    fn no_puede_quitarse_su_propio_rol_administrador() {
        let yo = actor();
        let e = entrada("a@unp.edu.pe", Some(COMISION), &[], None);
        assert!(validar_entrada(&e, &yo, Some(yo.usuario_id)).is_err());
        assert!(validar_entrada(&e, &yo, Some(99)).is_ok());
    }
}
