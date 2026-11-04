use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};

use crate::error::AppError;

pub fn generar_hash(password: &str) -> Result<String, argon2::password_hash::Error> {
    let salt = SaltString::generate(&mut OsRng);
    Ok(Argon2::default().hash_password(password.as_bytes(), &salt)?.to_string())
}

pub fn verificar_password(password: &str, hash: &str) -> bool {
    let Ok(hash) = PasswordHash::new(hash) else {
        return false;
    };
    Argon2::default().verify_password(password.as_bytes(), &hash).is_ok()
}

// Argon2 es intencionalmente lento: se ejecuta en un hilo aparte para no bloquear el servidor.
pub async fn hashear(password: String) -> Result<String, AppError> {
    tokio::task::spawn_blocking(move || generar_hash(&password))
        .await
        .map_err(|e| AppError::Interno(e.to_string()))?
        .map_err(|e| AppError::Interno(e.to_string()))
}

pub async fn verificar(password: String, hash: String) -> bool {
    tokio::task::spawn_blocking(move || verificar_password(&password, &hash))
        .await
        .unwrap_or(false)
}
