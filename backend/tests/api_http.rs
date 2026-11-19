use std::sync::Arc;
use axum::{body::Body, http::{Request,StatusCode}};
use tower::ServiceExt;
use backend::{auth::rate_limit::RateLimiter, config::app_state::AppState, repositories::{sesion::SesionRepository, usuario::UsuarioRepository}};
#[tokio::test]
async fn rutas_del_modelo_exigen_cookie_de_sesion() {
 let pool=sqlx::postgres::PgPoolOptions::new().connect_lazy("postgres://no_access@localhost/no_access").unwrap();
 let state=Arc::new(AppState {pool:pool.clone(),sesion_repository:SesionRepository::new(pool.clone()),usuario_repository:UsuarioRepository::new(pool),login_rate_limiter:RateLimiter::new(5,900)});
 let app=backend::routes::router(state.clone()).with_state(state);
 for (method,path) in [("POST","/api/admin/docentes"),("GET","/api/rubros"),("GET","/api/tablas/1/catalogo"),("POST","/api/evaluaciones/1/rubros/1/calificar"),("POST","/api/evaluaciones/1/recalcular"),("POST","/api/evaluaciones/1/cerrar"),("POST","/api/legajos/completo"),("GET","/api/docentes/1/resultados"),("POST","/api/informes/1/publicar")] {
  let response=app.clone().oneshot(Request::builder().method(method).uri(path).header("Content-Type","application/json").body(Body::from("{}")).unwrap()).await.unwrap();
  assert_eq!(response.status(),StatusCode::UNAUTHORIZED,"{method} {path}");
 }
 for r in backend::api::resources::RESOURCES {
  let response=app.clone().oneshot(Request::builder().uri(format!("/api/{}",r.path)).body(Body::empty()).unwrap()).await.unwrap();
  assert_eq!(response.status(),StatusCode::UNAUTHORIZED,"{}",r.path);
 }
}
