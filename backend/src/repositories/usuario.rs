use serde_json::json;
use sqlx::PgPool;

use crate::{
    entities::{docente::Docente, rol::Rol, sesion::UsuarioAutenticado, usuario::Usuario},
    repositories::sesion::SesionRepository,
};

/// Datos ya validados de un usuario (los valida el handler).
pub struct DatosUsuario {
    pub nombre_usuario: String,
    pub rol: String,
    pub es_administrador: bool,
    pub activo: bool,
    pub docente_id: Option<i32>,
}

/// Identificadores: los scripts de Lesly crean los objetos sin comillas, así
/// que PostgreSQL los pliega a minúsculas (app.usuario, app.nombreusuario…).
const SELECT_USUARIO: &str = r#"
    SELECT u.id,
           COALESCE(d.nombres || ' ' || d.apellidos, u.nombreusuario) AS nombre,
           u.nombreusuario AS nombre_usuario,
           d.correoinstitucional AS correo_institucional,
           r.nombre AS rol,
           u.esadministrador AS es_administrador,
           u.activo,
           u.iddocente AS docente_id
    FROM usuario u
    JOIN rol r ON r.id = u.idrol
    LEFT JOIN docente d ON d.id = u.iddocente"#;

const SELECT_ROL_ID: &str = "SELECT id FROM rol WHERE nombre = $1";

/// Inserta la auditoría del modelo nuevo (app.Auditoria, ligada a sesión).
/// Debe llamarse DENTRO de la misma transacción de la operación.
async fn auditar(
    tx: &mut sqlx::PgConnection,
    actor: &UsuarioAutenticado,
    accion: &str,
    antes: Option<serde_json::Value>,
    despues: serde_json::Value,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"INSERT INTO auditoria (idusuario, idsesionusuario, accion, fechahora, antes, despues)
           VALUES ($1, $2, $3, date_trunc('milliseconds', clock_timestamp()), $4, $5)"#,
    )
    .bind(actor.usuario_id)
    .bind(actor.sesion_id)
    .bind(accion)
    .bind(antes)
    .bind(despues)
    .execute(tx)
    .await?;
    Ok(())
}

pub struct UsuarioRepository {
    pool: PgPool,
}

impl UsuarioRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar(&self, q: Option<&str>, rol: Option<&str>) -> Result<Vec<Usuario>, sqlx::Error> {
        sqlx::query_as::<_, Usuario>(
            &format!(
                r#"{SELECT_USUARIO}
                   WHERE ($1::text IS NULL OR LOWER(u.nombreusuario) LIKE '%' || LOWER($1) || '%'
                          OR LOWER(COALESCE(d.nombres || ' ' || d.apellidos, '')) LIKE '%' || LOWER($1) || '%'
                          OR LOWER(COALESCE(d.correoinstitucional, '')) LIKE '%' || LOWER($1) || '%')
                     AND ($2::text IS NULL OR r.nombre = $2)
                   ORDER BY nombre"#
            )
        )
        .bind(q)
        .bind(rol)
        .fetch_all(&self.pool)
        .await
    }

    pub async fn obtener(&self, id: i32) -> Result<Usuario, sqlx::Error> {
        sqlx::query_as::<_, Usuario>(&format!("{SELECT_USUARIO} WHERE u.id = $1"))
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn listar_roles(&self) -> Result<Vec<Rol>, sqlx::Error> {
        sqlx::query_as::<_, Rol>("SELECT id, nombre FROM rol ORDER BY nombre")
            .fetch_all(&self.pool)
            .await
    }

    pub async fn listar_docentes(&self) -> Result<Vec<Docente>, sqlx::Error> {
        sqlx::query_as::<_, Docente>(
            r#"SELECT d.id, d.nombres, d.apellidos, d.categoria::text AS categoria, d.dni,
                      d.modalidad, d.regimen, d.fechanombramiento AS fecha_nombramiento,
                      da.nombre AS departamento, da.abreviatura AS abreviatura_departamento,
                      d.correoinstitucional AS correo_institucional
               FROM docente d
               JOIN departamentoacademico da ON da.id = d.iddepartamento
               ORDER BY d.apellidos, d.nombres"#,
        )
        .fetch_all(&self.pool)
        .await
    }

    /// CU12 — Registrar usuario (usuario + auditoría en una sola transacción).
    pub async fn crear(
        &self,
        actor: &UsuarioAutenticado,
        datos: &DatosUsuario,
        password_hash: &str,
    ) -> Result<Usuario, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let rol_id: i16 = sqlx::query_scalar(SELECT_ROL_ID)
            .bind(&datos.rol)
            .fetch_one(&mut *tx)
            .await?;

        let id: i32 = sqlx::query_scalar(
            r#"INSERT INTO usuario (nombreusuario, contrasenahash, activo, iddocente, idrol, esadministrador)
               VALUES ($1, $2, $3, $4, $5, $6) RETURNING id"#,
        )
        .bind(&datos.nombre_usuario)
        .bind(password_hash)
        .bind(datos.activo)
        .bind(datos.docente_id)
        .bind(rol_id)
        .bind(datos.es_administrador)
        .fetch_one(&mut *tx)
        .await?;

        auditar(
            &mut tx,
            actor,
            "CREAR_USUARIO",
            None,
            json!({ "id": id, "nombreUsuario": datos.nombre_usuario, "rol": datos.rol }),
        )
        .await?;

        tx.commit().await?;
        self.obtener(id).await
    }

    /// CU12 — Modificar usuario. `nuevo_hash = Some(..)` restablece la contraseña.
    pub async fn actualizar(
        &self,
        actor: &UsuarioAutenticado,
        id: i32,
        datos: &DatosUsuario,
        nuevo_hash: Option<&str>,
    ) -> Result<Usuario, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let rol_id: i16 = sqlx::query_scalar(SELECT_ROL_ID)
            .bind(&datos.rol)
            .fetch_one(&mut *tx)
            .await?;

        let antes: serde_json::Value =
            sqlx::query_scalar("SELECT to_jsonb(u) FROM usuario u WHERE id = $1")
                .bind(id)
                .fetch_one(&mut *tx)
                .await?;

        let filas = sqlx::query(
            r#"UPDATE usuario
               SET nombreusuario = $2, activo = $3, iddocente = $4, idrol = $5, esadministrador = $6
               WHERE id = $1"#,
        )
        .bind(id)
        .bind(&datos.nombre_usuario)
        .bind(datos.activo)
        .bind(datos.docente_id)
        .bind(rol_id)
        .bind(datos.es_administrador)
        .execute(&mut *tx)
        .await?
        .rows_affected();
        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        if let Some(hash) = nuevo_hash {
            sqlx::query("UPDATE usuario SET contrasenahash = $2 WHERE id = $1")
                .bind(id)
                .bind(hash)
                .execute(&mut *tx)
                .await?;
        }

        // Si se desactiva la cuenta o se restablece la contraseña, se cierran sus sesiones.
        if !datos.activo || nuevo_hash.is_some() {
            SesionRepository::cerrar_de_usuario(&mut tx, id).await?;
        }

        let despues: serde_json::Value =
            sqlx::query_scalar("SELECT to_jsonb(u) FROM usuario u WHERE id = $1")
                .bind(id)
                .fetch_one(&mut *tx)
                .await?;

        auditar(&mut tx, actor, "ACTUALIZAR_USUARIO", Some(antes), despues).await?;

        tx.commit().await?;
        self.obtener(id).await
    }
}

// Responsable: Esteban | Agente: OpenCode | Modelo: GLM-5.3-Flash Free | Fecha: 2026-11-17 09:47:35-05:00
