use super::*;
use chrono::NaiveDate;
use serde::Deserialize;
use axum::routing::post;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Calificar { #[serde(default = "empty_object")] pub decisiones: Value }
fn empty_object()->Value {serde_json::json!({})}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Cerrar { pub numero: i32, pub recomendacion: String, pub contenido: Value, #[serde(default)] pub publicar: bool }
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct LegajoCompleto { pub docente_id: i32, pub fecha_apertura: NaiveDate, pub meritos: Value }
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Vista { vista: Option<String> }

/// El procedimiento valida comisión, rubro, decisiones y conserva auditoría en la transacción.
pub async fn calificar(conn:&mut PgConnection, actor:&UsuarioAutenticado, id:i32, rubro:i32, body:Calificar)->Result<Value,AppError>{
 if rubro<1 || !body.decisiones.is_object(){return Err(invalid("Indica un rubro positivo y decisiones como objeto."));}
 let row=sqlx::query("CALL app.sp_calcular_puntaje_rubro($1,$2,$3,$4,NULL::jsonb,$5)")
 .bind(id).bind(rubro).bind(actor.usuario_id).bind(actor.sesion_id).bind(body.decisiones).fetch_one(conn).await?;
 Ok(row.try_get("p_resultado")?)
}
async fn calcular(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>,Path((id,rubro)):Path<(i32,i32)>,Json(body):Json<Calificar>)->Result<Json<Value>,AppError>{
 let mut tx=state.pool.begin().await?;let result=calificar(&mut tx,&actor,id,rubro,body).await?;tx.commit().await?;Ok(Json(result))
}
async fn recalcular(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>,Path(id):Path<i32>)->Result<Json<Value>,AppError>{
 let mut tx=state.pool.begin().await?;
 let row=sqlx::query("CALL app.sp_recalcular_total_evaluacion($1,$2,$3,NULL::jsonb)").bind(id).bind(actor.usuario_id).bind(actor.sesion_id).fetch_one(&mut *tx).await?;
 let result:Value=row.try_get("p_resultado")?;tx.commit().await?;Ok(Json(result))
}
async fn cerrar(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>,Path(id):Path<i32>,Json(body):Json<Cerrar>)->Result<Json<Value>,AppError>{
 let mut tx=state.pool.begin().await?;
 let row=sqlx::query("CALL app.sp_cerrar_evaluacion_con_acta($1,$2,$3,$4,$5,$6,NULL::jsonb,$7)")
 .bind(id).bind(body.numero).bind(body.recomendacion).bind(body.contenido).bind(actor.usuario_id).bind(actor.sesion_id).bind(body.publicar).fetch_one(&mut *tx).await?;
 let result:Value=row.try_get("p_resultado")?;tx.commit().await?;Ok(Json(result))
}
async fn registrar(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>,Json(body):Json<LegajoCompleto>)->Result<(StatusCode,Json<Value>),AppError>{
 let mut tx=state.pool.begin().await?;
 let row=sqlx::query("CALL app.sp_registrar_legajo_completo($1,$2,$3,$4,$5,NULL::jsonb)")
 .bind(body.docente_id).bind(body.fecha_apertura).bind(body.meritos).bind(actor.usuario_id).bind(actor.sesion_id).fetch_one(&mut *tx).await?;
 let result:Value=row.try_get("p_resultado")?;tx.commit().await?;Ok((StatusCode::CREATED,Json(result)))
}
async fn resultados(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>,Path(id):Path<i32>,Query(vista):Query<Vista>)->Result<Json<Value>,AppError>{
 let mut tx=state.pool.begin().await?;
 let row=sqlx::query("CALL app.sp_obtener_resultados_docente($1,$2,$3,$4,NULL::jsonb)")
 .bind(id).bind(vista.vista.unwrap_or_else(||"INFORMES_PUBLICADOS".into())).bind(actor.usuario_id).bind(actor.sesion_id).fetch_one(&mut *tx).await?;
 let result:Value=row.try_get("p_resultado")?;tx.commit().await?;Ok(Json(result))
}
async fn catalogo(State(state):State<Arc<AppState>>,Extension(_actor):Extension<UsuarioAutenticado>,Path(id):Path<i16>)->Result<Json<Value>,AppError>{
 // Una sola consulta: instantánea consistente del árbol completo de una versión.
 let result:Value=sqlx::query_scalar("SELECT jsonb_build_object('tabla',to_jsonb(t),'rubros',COALESCE((SELECT jsonb_agg(to_jsonb(r)||jsonb_build_object('subrubros',COALESCE((SELECT jsonb_agg(to_jsonb(s)||jsonb_build_object('items',COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM app.item i WHERE i.idsubrubro=s.id),'[]')) ORDER BY s.orden) FROM app.subrubro s WHERE s.idrubro=r.id),'[]')) ORDER BY r.numero) FROM app.rubro r WHERE r.idtablacalificacion=t.id),'[]')) FROM app.tablacalificaciones t WHERE id=$1").bind(id).fetch_one(&state.pool).await?;
 let mut result=result;
 result["tabla"]=output(resource("tablas"),result["tabla"].take());
 if let Some(rubros)=result["rubros"].as_array_mut(){ for rubro in rubros {
  let mut subs=rubro["subrubros"].take();
  if let Some(subs)=subs.as_array_mut(){for sub in subs {
   let items=sub["items"].as_array().unwrap().iter().cloned().map(|i|output(resource("items"),i)).collect::<Vec<_>>();
   *sub=output(resource("subrubros"),sub.take());sub["items"]=serde_json::json!(items);
  }}
  *rubro=output(resource("rubros"),rubro.take());rubro["subrubros"]=subs;
 }}
 Ok(Json(result))
}
async fn publicar(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>,Path(id):Path<i32>)->Result<Json<Value>,AppError>{
 let mut tx=state.pool.begin().await?;context(&mut tx,&actor).await?;
 let r=resource("informes");
 let sql=format!("SELECT to_jsonb(t) FROM app.informeevaluacion t WHERE id=$1 AND ({}) FOR UPDATE",access::read(r,&actor));
 let before:Value=sqlx::query_scalar(&sql).bind(id).fetch_one(&mut *tx).await?;
 let after:Value=sqlx::query_scalar("UPDATE app.informeevaluacion t SET estadopublicacion=true,fechapublicacion=COALESCE(fechapublicacion,date_trunc('second',clock_timestamp())) WHERE id=$1 AND fechaemision IS NOT NULL AND contenido IS NOT NULL RETURNING to_jsonb(t)").bind(id).fetch_one(&mut *tx).await?;
 audit(&mut tx,&actor,"PUBLICAR_INFORME",before,after.clone()).await?;tx.commit().await?;Ok(Json(output(r,after)))
}
async fn actividad(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>)->Result<Json<Vec<Value>>,AppError>{
 if actor.rol_activo=="Docente"{return Err(forbidden());}
 // No exponer antes/después: auditorías de cuentas pueden contener hashes.
 let rows:Vec<Value>=sqlx::query_scalar("SELECT jsonb_build_object('id',a.id,'usuario_id',a.idusuario,'operacion',a.accion,'fecha_hora',a.fechahora,'version_documento_id',a.idversiondoc) FROM app.auditoria a WHERE $1 OR a.idusuario=$2 ORDER BY a.id DESC LIMIT 200").bind(actor.rol_activo=="Administrador").bind(actor.usuario_id).fetch_all(&state.pool).await?;Ok(Json(rows))
}
pub fn router()->Router<Arc<AppState>>{
 Router::new()
 .route("/api/evaluaciones/{id}/rubros/{rubro}/calificar",post(calcular))
 .route("/api/evaluaciones/{id}/recalcular",post(recalcular))
 .route("/api/evaluaciones/{id}/cerrar",post(cerrar))
 .route("/api/legajos/completo",post(registrar))
 .route("/api/docentes/{id}/resultados",get(resultados))
 .route("/api/tablas/{id}/catalogo",get(catalogo))
 .route("/api/informes/{id}/publicar",post(publicar))
 .route("/api/actividad",get(actividad))
}
