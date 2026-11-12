use argon2::{
    password_hash::{rand_core::OsRng, PasswordHasher, SaltString},
    Argon2,
};
use dotenvy::dotenv;
use sqlx::{postgres::PgPoolOptions, PgPool};
use std::env;
use std::io::{self, Write};

fn leer_linea(mensaje: &str) -> io::Result<String> {
    print!("{}", mensaje);
    io::stdout().flush()?;
    let mut entrada = String::new();
    io::stdin().read_line(&mut entrada)?;
    Ok(entrada.trim().to_string())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenv().ok();

    let database_url = env::var("DATABASE_URL").expect("DATABASE_URL no encontrada en .env");
    let pool: PgPool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await?;

    // Crear el esquema si no existe
    sqlx::query("CREATE SCHEMA IF NOT EXISTS app").execute(&pool).await?;

    // Solicitar datos del administrador por consola
    let nombre: String = leer_linea("Nombre del administrador: ")?;
    let correo: String = leer_linea("Correo institucional (@unp.edu.pe): ")?;
    let password: String = leer_linea("Contraseña: ")?;

    // Hashear contraseña con Argon2
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();
    let password_hash = argon2
        .hash_password(password.as_bytes(), &salt)
        .map_err(|e| e.to_string())?
        .to_string();

    // Insertar rol Administrador si no existe
    let rol_id: uuid::Uuid = sqlx::query_scalar(
        "INSERT INTO app.rol (nombre)
         VALUES ('Administrador')
         ON CONFLICT (nombre) DO UPDATE SET nombre = EXCLUDED.nombre
         RETURNING id",
    )
    .fetch_one(&pool)
    .await?;

    // Insertar usuario
    let usuario_id: uuid::Uuid = sqlx::query_scalar(
        "INSERT INTO app.usuario (nombre, correo_institucional, password_hash, activo, docente_id)
         VALUES ($1, $2, $3, TRUE, NULL)
         RETURNING id",
    )
    .bind(&nombre)
    .bind(&correo.to_lowercase())
    .bind(&password_hash)
    .fetch_one(&pool)
    .await?;

    // Asignar rol
    sqlx::query(
        "INSERT INTO app.usuariorol (usuario_id, rol_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING",
    )
    .bind(usuario_id)
    .bind(rol_id)
    .execute(&pool)
    .await?;

    println!("\n✅ Administrador creado correctamente:");
    println!("   Nombre: {}", nombre);
    println!("   Correo: {}", correo);
    println!("   ID: {}", usuario_id);

    Ok(())
}
