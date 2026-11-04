use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    entities::{docente::Docente, rol::Rol, usuario::Usuario},
    repositories::actividad,
};

/// Datos ya validados de un usuario (los valida el handler).
pub struct DatosUsuario {
    pub nombre: String,
    pub correo_institucional: String,
    pub activo: bool,
    pub docente_id: Option<Uuid>,
    pub roles: Vec<String>,
}

const SELECT_USUARIO: &str = r#"
    SELECT u.id, u.nombre, u.correo_institucional, u.activo, u.docente_id,
           ARRAY(SELECT r.nombre::text FROM usuariorol ur
                 JOIN rol r ON r.id = ur.rol_id
                 WHERE ur.usuario_id = u.id ORDER BY r.nombre) AS roles
    FROM usuario u"#;

pub struct UsuarioRepository {
    pool: PgPool,
}

impl UsuarioRepository {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    pub async fn listar(&self, q: Option<&str>, rol: Option<&str>) -> Result<Vec<Usuario>, sqlx::Error> {
        let consulta = format!(
            r#"{SELECT_USUARIO}
               WHERE ($1::text IS NULL
                      OR LOWER(u.nombre || ' ' || u.correo_institucional) LIKE '%' || LOWER($1) || '%')
                 AND ($2::text IS NULL
                      OR EXISTS (SELECT 1 FROM usuariorol ur JOIN rol r ON r.id = ur.rol_id
                                 WHERE ur.usuario_id = u.id AND r.nombre = $2))
               ORDER BY u.nombre"#
        );
        sqlx::query_as::<_, Usuario>(&consulta)
            .bind(q)
            .bind(rol)
            .fetch_all(&self.pool)
            .await
    }

    pub async fn obtener(&self, id: Uuid) -> Result<Usuario, sqlx::Error> {
        let consulta = format!("{SELECT_USUARIO} WHERE u.id = $1");
        sqlx::query_as::<_, Usuario>(&consulta)
            .bind(id)
            .fetch_one(&self.pool)
            .await
    }

    pub async fn listar_roles(&self) -> Result<Vec<Rol>, sqlx::Error> {
        sqlx::query_as::<_, Rol>("SELECT id, nombre::text AS nombre FROM rol ORDER BY nombre")
            .fetch_all(&self.pool)
            .await
    }

    pub async fn listar_docentes(&self) -> Result<Vec<Docente>, sqlx::Error> {
        sqlx::query_as::<_, Docente>(
            r#"SELECT d.id, d.nombres_apellidos, d.categoria, d.modalidad, d.regimen_dedicacion,
                      d.fecha_nombramiento, da.nombre AS departamento
               FROM docente d
               JOIN departamentoacademico da ON da.id = d.departamento_id
               ORDER BY d.nombres_apellidos"#,
        )
        .fetch_all(&self.pool)
        .await
    }

    /// CU12 — Registrar usuario (usuario + roles + auditoría en una sola transacción).
    pub async fn crear(
        &self,
        actor_id: Uuid,
        datos: &DatosUsuario,
        password_hash: &str,
    ) -> Result<Usuario, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO usuario (nombre, correo_institucional, password_hash, activo, docente_id)
             VALUES ($1, $2, $3, $4, $5) RETURNING id",
        )
        .bind(&datos.nombre)
        .bind(&datos.correo_institucional)
        .bind(password_hash)
        .bind(datos.activo)
        .bind(datos.docente_id)
        .fetch_one(&mut *tx)
        .await?;

        for rol in &datos.roles {
            sqlx::query("INSERT INTO usuariorol (usuario_id, rol_id) SELECT $1, id FROM rol WHERE nombre = $2")
                .bind(id)
                .bind(rol)
                .execute(&mut *tx)
                .await?;
        }

        actividad::registrar(&mut tx, actor_id, "Registrar usuario", &datos.correo_institucional, Some(id)).await?;
        tx.commit().await?;
        self.obtener(id).await
    }

    /// CU12 — Modificar usuario y roles. `nuevo_hash = Some(..)` restablece la contraseña.
    pub async fn actualizar(
        &self,
        actor_id: Uuid,
        id: Uuid,
        datos: &DatosUsuario,
        nuevo_hash: Option<&str>,
    ) -> Result<Usuario, sqlx::Error> {
        let mut tx = self.pool.begin().await?;

        let filas = sqlx::query(
            "UPDATE usuario SET nombre = $2, correo_institucional = $3, activo = $4, docente_id = $5
             WHERE id = $1",
        )
        .bind(id)
        .bind(&datos.nombre)
        .bind(&datos.correo_institucional)
        .bind(datos.activo)
        .bind(datos.docente_id)
        .execute(&mut *tx)
        .await?
        .rows_affected();
        if filas == 0 {
            return Err(sqlx::Error::RowNotFound);
        }

        if let Some(hash) = nuevo_hash {
            sqlx::query("UPDATE usuario SET password_hash = $2 WHERE id = $1")
                .bind(id)
                .bind(hash)
                .execute(&mut *tx)
                .await?;
        }

        sqlx::query("DELETE FROM usuariorol WHERE usuario_id = $1")
            .bind(id)
            .execute(&mut *tx)
            .await?;
        for rol in &datos.roles {
            sqlx::query("INSERT INTO usuariorol (usuario_id, rol_id) SELECT $1, id FROM rol WHERE nombre = $2")
                .bind(id)
                .bind(rol)
                .execute(&mut *tx)
                .await?;
        }

        // Si se desactiva la cuenta o se restablece la contraseña, se cierran sus sesiones.
        if !datos.activo || nuevo_hash.is_some() {
            sqlx::query("UPDATE sesion SET fecha_cierre = NOW() WHERE usuario_id = $1 AND fecha_cierre IS NULL")
                .bind(id)
                .execute(&mut *tx)
                .await?;
        }

        actividad::registrar(&mut tx, actor_id, "Modificar usuario y roles", &datos.correo_institucional, Some(id)).await?;
        tx.commit().await?;
        self.obtener(id).await
    }
}
