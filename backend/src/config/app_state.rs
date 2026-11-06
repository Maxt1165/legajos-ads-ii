use std::sync::Arc;

use sqlx::PgPool;

use crate::auth::rate_limit::RateLimiter;
use crate::repositories::{
    actividad::ActividadRepository, comision::ComisionRepository, convocatoria::ConvocatoriaRepository,
    criterio_calificacion::CriterioRepository, documento::DocumentoRepository,
    evaluacion::EvaluacionRepository, item::ItemRepository, legajo::LegajoRepository,
    merito::MeritoRepository, sesion::SesionRepository, tabla::TablaRepository,
    usuario::UsuarioRepository, validacion::{ObservacionRepository, ValidacionRepository},
};

/// Estado compartido por todos los handlers (se obtiene con `State<Arc<AppState>>`).
pub struct AppState {
    pub pool: PgPool,
    pub usuario_repository: UsuarioRepository,
    pub sesion_repository: SesionRepository,
    pub convocatoria_repository: ConvocatoriaRepository,
    pub tabla_repository: TablaRepository,
    pub actividad_repository: ActividadRepository,
    pub legajo_repository: LegajoRepository,
    pub merito_repository: MeritoRepository,
    pub documento_repository: DocumentoRepository,
    pub evaluacion_repository: EvaluacionRepository,
    pub comision_repository: ComisionRepository,
    pub validacion_repository: ValidacionRepository,
    pub observacion_repository: ObservacionRepository,
    pub item_repository: ItemRepository,
    pub criterio_repository: CriterioRepository,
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
        legajo_repository: LegajoRepository::new(pool.clone()),
        merito_repository: MeritoRepository::new(pool.clone()),
        documento_repository: DocumentoRepository::new(pool.clone()),
        evaluacion_repository: EvaluacionRepository::new(pool.clone()),
        comision_repository: ComisionRepository::new(pool.clone()),
        validacion_repository: ValidacionRepository::new(pool.clone()),
        observacion_repository: ObservacionRepository::new(pool.clone()),
        item_repository: ItemRepository::new(pool.clone()),
        criterio_repository: CriterioRepository::new(pool.clone()),
        login_rate_limiter: RateLimiter::new(5, 900), // 5 intentos por 15 minutos
    })
}
