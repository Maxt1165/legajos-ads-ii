use std::sync::Arc;

use sqlx::PgPool;

use crate::auth::rate_limit::RateLimiter;
use crate::repositories::{sesion::SesionRepository, usuario::UsuarioRepository};

/// Estado compartido por todos los handlers (se obtiene con `State<Arc<AppState>>`).
///
/// FASE 1 (modelo de Lesly): solo usuario y sesión. Los demás repositorios
/// vuelven cuando sus módulos se porten al modelo nuevo.
pub struct AppState {
    pub pool: PgPool,
    pub usuario_repository: UsuarioRepository,
    pub sesion_repository: SesionRepository,
    pub login_rate_limiter: RateLimiter,
}

pub async fn crear(pool: PgPool) -> Arc<AppState> {
    crate::config::migrations::ejecutar_migraciones(&pool).await;

    Arc::new(AppState {
        pool: pool.clone(),
        usuario_repository: UsuarioRepository::new(pool.clone()),
        sesion_repository: SesionRepository::new(pool.clone()),
        login_rate_limiter: RateLimiter::new(5, 900), // 5 intentos por 15 minutos
    })
}
