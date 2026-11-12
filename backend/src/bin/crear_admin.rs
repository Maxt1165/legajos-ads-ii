use argon2::{
    password_hash::{rand_core::OsRng, PasswordHasher, SaltString},
    Argon2,
};
use dotenvy::dotenv;
use sqlx::{postgres::PgPoolOptions, PgPool};
use std::env;
use std::io::{self, Write};

use backend::entities::rol::{ADMINISTRADOR, COMISION, DOCENTE};

fn leer_linea(mensaje: &str) -> io::Result<String> {
    print!("{}", mensaje);
    io::stdout().flush()?;
    let mut entrada = String::new();
    io::stdin().read_line(&mut entrada)?;
    Ok(entrada.trim().to_string())
}

/// Crea el administrador inicial sobre el modelo nuevo (app.Usuario).
///
/// Nota: los scripts de Lesly (00-05) NO siembran los roles; este binario los
/// crea si faltan (pendiente confirmar con el equipo si se siembran en la BD).
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenv().ok();

    let database_url = env::var("DATABASE_URL").expect("DATABASE_URL no encontrada en .env");
    let pool: PgPool = PgPoolOptions::new()
        .max_connections(5)
        .after_connect(|conn, _meta| {
            Box::pin(async move {
                sqlx::query("SET search_path TO app").execute(conn).await?;
                Ok(())
            })
        })
        .connect(&database_url)
        .await?;

    // Crear el esquema si no existe
    sqlx::query("CREATE SCHEMA IF NOT EXISTS app").execute(&pool).await?;

    // Sembrar los roles del sistema si no existen
    for rol in [DOCENTE, COMISION, ADMINISTRADOR] {
        sqlx::query("INSERT INTO rol (nombre, activo) VALUES ($1, TRUE) ON CONFLICT (nombre) DO NOTHING")
            .bind(rol)
            .execute(&pool)
            .await?;
    }

    // Solicitar datos del administrador por consola
    let nombre_usuario: String = leer_linea("Usuario (correo institucional, p. ej. legajos@unp.edu.pe): ")?;
    let password: String = leer_linea("Contraseña: ")?;

    let nombre_usuario = nombre_usuario.to_lowercase();
    if nombre_usuario.is_empty() || password.is_empty() {
        eprintln!("❌ Usuario y contraseña no pueden quedar vacíos.");
        std::process::exit(1);
    }

    // Hashear contraseña con Argon2
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();
    let password_hash = argon2
        .hash_password(password.as_bytes(), &salt)
        .map_err(|e| e.to_string())?
        .to_string();

    // Insertar el usuario administrador (idDocente NULL, idRol = Administrador)
    let usuario_id: i32 = sqlx::query_scalar(
        r#"INSERT INTO usuario (nombreusuario, contrasenahash, activo, iddocente, idrol, esadministrador)
           SELECT $1, $2, TRUE, NULL, id, TRUE FROM rol WHERE nombre = $3
           RETURNING id"#,
    )
    .bind(&nombre_usuario)
    .bind(&password_hash)
    .bind(ADMINISTRADOR)
    .fetch_one(&pool)
    .await?;

    println!("\n✅ Administrador creado correctamente:");
    println!("   Usuario: {}", nombre_usuario);
    println!("   Rol: {}", ADMINISTRADOR);
    println!("   ID: {}", usuario_id);

    Ok(())
}
