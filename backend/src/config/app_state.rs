use std::sync::Arc;

use sqlx::PgPool;

use crate::auth::rate_limit::RateLimiter;
use crate::repositories::{
    actividad::ActividadRepository, convocatoria::ConvocatoriaRepository,
    sesion::SesionRepository, tabla::TablaRepository, usuario::UsuarioRepository,
};

/// Estado compartido por todos los handlers (se obtiene con `State<Arc<AppState>>`).
pub struct AppState {
    pub pool: PgPool,
    pub usuario_repository: UsuarioRepository,
    pub sesion_repository: SesionRepository,
    pub convocatoria_repository: ConvocatoriaRepository,
    pub tabla_repository: TablaRepository,
    pub actividad_repository: ActividadRepository,
    pub login_rate_limiter: RateLimiter,
}

pub async fn crear(pool: PgPool) -> Arc<AppState> {
    crate::config::migrations::ejecutar_migraciones(&pool).await;

    Arc::new(AppState {
        pool: pool.clone(),
        usuario_repository: UsuarioRepository::new(pool.clone()),
        sesion_repository: SesionRepository::new(pool.clone()),
        convocatoria_repository: ConvocatoriaRepository::new(pool.clone()),
        tabla_repository: TablaRepository::new(pool.clone()),
        actividad_repository: ActividadRepository::new(pool.clone()),
        login_rate_limiter: RateLimiter::new(5, 900), // 5 intentos por 15 minutos
    })
}
