//! Crea el primer administrador desde la terminal:  cargo run --bin crear_admin
//! (el servidor debe haberse ejecutado antes al menos una vez para crear las tablas).
use std::io::{self, Write};

use backend::auth::password::generar_hash;
use backend::config::database::conectar;
use uuid::Uuid;

fn leer(etiqueta: &str) -> String {
    print!("{etiqueta}: ");
    io::stdout().flush().unwrap();
    let mut linea = String::new();
    io::stdin().read_line(&mut linea).unwrap();
    linea.trim().to_string()
}

#[tokio::main]
async fn main() {
    let pool = match conectar().await {
        Ok(pool) => pool,
        Err(e) => {
            eprintln!("Error al conectar con PostgreSQL: {e}");
            std::process::exit(1);
        }
    };

    let nombre = leer("Nombre completo");
    let correo = leer("Correo institucional (@unp.edu.pe)").to_lowercase();
    if nombre.is_empty() || !correo.ends_with("@unp.edu.pe") {
        eprintln!("Ingresa un nombre y un correo @unp.edu.pe.");
        std::process::exit(1);
    }

    let password = rpassword::prompt_password("Contraseña (mínimo 8 caracteres): ").unwrap();
    if password.chars().count() < 8 {
        eprintln!("La contraseña debe tener al menos 8 caracteres.");
        std::process::exit(1);
    }
    let hash = match generar_hash(&password) {
        Ok(h) => h,
        Err(e) => {
            eprintln!("Error al generar el hash: {e}");
            std::process::exit(1);
        }
    };

    let id: Uuid = match sqlx::query_scalar(
        "INSERT INTO usuario (nombre, correo_institucional, password_hash) VALUES ($1, $2, $3) RETURNING id",
    )
    .bind(&nombre)
    .bind(&correo)
    .bind(&hash)
    .fetch_one(&pool)
    .await
    {
        Ok(id) => id,
        Err(e) => {
            eprintln!("Error al insertar el usuario: {e}");
            std::process::exit(1);
        }
    };

    if let Err(e) = sqlx::query(
        "INSERT INTO usuariorol (usuario_id, rol_id) SELECT $1, id FROM rol WHERE nombre = 'Administrador'",
    )
    .bind(id)
    .execute(&pool)
    .await
    {
        eprintln!("Error al asignar el rol: {e}");
        std::process::exit(1);
    }

    let _ = sqlx::query(
        "INSERT INTO registroactividad (usuario_id, operacion, objeto_afectado, objeto_id)
         VALUES ($1, 'Crear administrador inicial', $2, $1)",
    )
    .bind(id)
    .bind(&correo)
    .execute(&pool)
    .await;

    println!("Administrador '{correo}' creado correctamente.");
}
