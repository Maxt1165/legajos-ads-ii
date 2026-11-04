use dotenvy::dotenv;
use sqlx::{postgres::PgPoolOptions, PgPool};
use std::env;

/// Lee .env, crea el pool y lo devuelve. Es la única función que sabe cómo conectarse.
pub async fn conectar() -> Result<PgPool, sqlx::Error> {
    dotenv().ok();
    let database_url = env::var("DATABASE_URL").expect("DATABASE_URL no encontrada");

    PgPoolOptions::new()
        .max_connections(5)
        .after_connect(|conn, _meta| {
            Box::pin(async move {
                // Todas las tablas viven en el esquema "app"
                sqlx::query("SET search_path TO app").execute(conn).await?;
                Ok(())
            })
        })
        .connect(&database_url)
        .await
}
