use backend::config;
use backend::routes;

use axum::http::{header, HeaderValue, Method};
use std::env;
use tower_http::cors::CorsLayer;

#[tokio::main]
async fn main() {
    // 1. Conectar a PostgreSQL
    let pool = match config::database::conectar().await {
        Ok(pool) => {
            println!("Conexión exitosa con PostgreSQL");
            pool
        }
        Err(error) => {
            eprintln!("Error al conectar con PostgreSQL: {error}");
            std::process::exit(1);
        }
    };

    // 2. Migraciones + repositorios
    let app_state = config::app_state::crear(pool).await;

    // 3. Router + CORS
    let app = routes::router(app_state.clone())
        .layer(configurar_cors())
        .with_state(app_state);

    // 4. Escuchar
    let port: u16 = env::var("PORT")
        .unwrap_or_else(|_| "3000".to_string())
        .parse()
        .expect("PORT debe ser un número válido");
    let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{port}"))
        .await
        .expect("No se pudo vincular al puerto");
    println!("Servidor iniciado en http://0.0.0.0:{port}");
    axum::serve(listener, app)
        .await
        .expect("Error al ejecutar el servidor");
}

fn configurar_cors() -> CorsLayer {
    let frontend = env::var("FRONTEND_URL").unwrap_or_else(|_| "http://localhost:5173".to_string());
    let origen: HeaderValue = frontend
        .trim_end_matches('/')
        .parse()
        .expect("FRONTEND_URL no es válida");

    // allow_credentials(true) es necesario para que el navegador envíe la cookie de sesión.
    CorsLayer::new()
        .allow_origin(origen)
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PUT,
            Method::PATCH,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([
            header::CONTENT_TYPE,
            header::AUTHORIZATION,
            header::ACCEPT,
            header::COOKIE,
        ])
        .allow_credentials(true)
}
