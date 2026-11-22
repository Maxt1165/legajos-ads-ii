//! API del esquema app. Los nombres de tabla/columna proceden exclusivamente del catálogo estático.
pub mod resources;
pub mod procedures;
mod access;
use std::{collections::BTreeMap, sync::Arc};
use axum::{extract::{Path, Query, State}, http::StatusCode, routing::get, Extension, Json, Router};
use serde_json::{Map, Value};
use sqlx::{PgConnection, Row};
use crate::{config::app_state::AppState, entities::sesion::UsuarioAutenticado, error::AppError};
use resources::{Resource, RESOURCES};

#[derive(Clone, Copy, PartialEq)]
pub enum Policy { Admin, Owner, Commission, None }
pub fn resource(path: &str) -> &'static Resource { RESOURCES.iter().find(|r| r.path==path).expect("recurso interno") }
fn invalid(message: &str) -> AppError { AppError::Validacion(message.into()) }
fn forbidden() -> AppError { AppError::Prohibido("No tienes acceso a este registro u operación.".into()) }
pub fn output(r: &Resource, value: Value) -> Value {
 Value::Object(r.fields.iter().filter_map(|(api,db)|value.get(*db).map(|v|(api.to_string(),v.clone()))).collect())
}
pub async fn context(conn: &mut PgConnection, actor: &UsuarioAutenticado) -> Result<(),AppError> {
 // Mismo orden de bloqueo que los procedimientos y triggers del esquema.
 sqlx::query("UPDATE app.controlreglasimplementacion SET marca=NOT marca WHERE id").execute(&mut *conn).await?;
 sqlx::query("SELECT app.exigir_sesion($1,$2), set_config('legajos.id_usuario',$1::text,true), set_config('legajos.id_sesion',$2::text,true)")
 .bind(actor.usuario_id).bind(actor.sesion_id).execute(conn).await?;
 Ok(())
}
pub async fn audit(conn: &mut PgConnection, actor: &UsuarioAutenticado, action: &str, before: Value, after: Value) -> Result<(),AppError> {
 sqlx::query("CALL app.sp_auditar_operacion($1,$2,$3,$4,$5,NULL::jsonb)").bind(actor.usuario_id).bind(actor.sesion_id).bind(action).bind(before).bind(after).execute(conn).await?;
 Ok(())
}
fn input(r: &Resource, body: Value, update: bool, es_admin: bool) -> Result<Map<String,Value>,AppError> {
 let object=body.as_object().ok_or_else(||invalid("Se requiere un objeto JSON."))?;
 let mut mapped=Map::new();
 for (key,value) in object {
  let (_,column)=r.fields.iter().find(|(api,_)|*api==key).ok_or_else(||invalid(&format!("Campo desconocido: {key}")))?;
  // El administrador puede reubicar una fila cambiando su clave foránea
  // (docente a otro departamento, departamento a otra facultad, etc.), salvo en
  // el catálogo de calificaciones, que solo se modifica versionando.
  let ids_bloqueados=update && key.starts_with("id_") && (!es_admin || matches!(r.path,"tablas"|"rubros"|"subrubros"|"items"));
  if key=="id" || r.server_fields.contains(&key.as_str()) || ids_bloqueados {
   // La revisión de subsanaciones pertenece exclusivamente a la comisión.
   if !(update && ((r.path=="subsanaciones" && key=="estado_revision") || (r.path=="observaciones" && key=="estado"))) { return Err(invalid(&format!("Campo no editable: {key}"))); }
  }
  if value.as_str().is_some_and(|v|v.trim().is_empty()) { return Err(invalid(&format!("El campo {key} no puede quedar vacío."))); }
  mapped.insert(column.to_string(),value.clone());
 }
 if mapped.is_empty() { return Err(invalid("No se indicaron campos.")); }
 if r.path=="subsanaciones" && update && object.keys().any(|k|k!="estado_revision") { return Err(invalid("Solo se permite actualizar estado_revision.")); }
 if r.path=="docentes" {
  if let Some(dni)=object.get("dni") { if !dni.as_str().is_some_and(|d|d.len()==8 && d.bytes().all(|c|c.is_ascii_digit())) { return Err(invalid("El DNI debe tener ocho dígitos.")); } }
  if let Some(mail)=object.get("correo_institucional") { if !mail.as_str().is_some_and(|m|m.split_once('@').is_some_and(|(a,b)| !a.is_empty() && b.contains('.') && !b.contains('@')) && !m.chars().any(char::is_whitespace)) { return Err(invalid("Ingresa un correo válido.")); } }
 }
 Ok(mapped)
}
fn defaults(r: &Resource, body: &Map<String,Value>) -> Vec<(&'static str,&'static str)> {
 match r.path {
 "evaluaciones"=>vec![("fechainicio","date_trunc('second',clock_timestamp())"),("estado","'0'")],
 "presentaciones"=>vec![("fechapresentacion","date_trunc('second',clock_timestamp())")],
 "validaciones" if body.get("decision").is_some_and(|v|!v.is_null())=>vec![("fechahora","date_trunc('second',clock_timestamp())")],
 "validaciones"=>vec![("fechahora","NULL")],
 "reclamos"=>vec![("fechareclamo","date_trunc('second',clock_timestamp())")],
 _=>vec![] }
}
pub async fn read_one(conn: &mut PgConnection, r: &Resource, id: i64, actor: &UsuarioAutenticado) -> Result<Value,AppError> {
 let sql=format!("SELECT to_jsonb(t) FROM app.{} t WHERE t.id=$1 AND ({})",r.table,access::read(r,actor));
 let value:Value=sqlx::query_scalar(&sql).bind(id).fetch_one(conn).await?;
 Ok(output(r,value))
}
pub async fn mutate(conn: &mut PgConnection, r: &Resource, id: Option<i64>, body: Value, actor: &UsuarioAutenticado) -> Result<Value,AppError> {
 let policy=if id.is_some(){r.update}else{r.create};
 if policy==Policy::None { return Err(forbidden()); }
 if policy==Policy::Admin { actor.exigir_rol("Administrador")?; }
 let mapped=input(r,body,id.is_some(),policy==Policy::Admin)?;
 context(conn,actor).await?;
 let before=if let Some(id)=id {
  let sql=format!("SELECT to_jsonb(t) FROM app.{} t WHERE t.id=$1 FOR UPDATE",r.table);
  sqlx::query_scalar::<_,Value>(&sql).bind(id).fetch_one(&mut *conn).await?
 }else{Value::Null};
 let candidate=if id.is_some(){before.clone()}else{Value::Object(mapped.clone())};
 let allowed:bool=sqlx::query_scalar(&format!("SELECT {} FROM jsonb_populate_record(NULL::app.{},$1) t",access::write(r,actor,policy),r.table)).bind(candidate).fetch_one(&mut *conn).await?;
 if !allowed {
  return Err(if policy==Policy::Commission {
   AppError::Prohibido("Solo un miembro vigente de la comisión evaluadora asignada (con evaluación abierta) puede realizar esta operación.".into())
  } else {
   forbidden()
  });
 }
 access::catalog_unlocked(conn,r,&before,&mapped).await?;
 let generated=defaults(r,&mapped);
 let columns:Vec<&str>=mapped.keys().map(String::as_str).chain(generated.iter().map(|(k,_)|*k)).collect();
 let expressions:Vec<&str>=mapped.keys().map(String::as_str).chain(generated.iter().map(|(_,v)|*v)).collect();
 let selection=format!("SELECT {} FROM jsonb_populate_record(NULL::app.{},$1)",expressions.join(","),r.table);
 let sql=if id.is_some(){format!("UPDATE app.{} t SET ({})=({}) WHERE id=$2 RETURNING to_jsonb(t)",r.table,columns.join(","),selection)}
 else{format!("INSERT INTO app.{} AS t ({}) {} RETURNING to_jsonb(t)",r.table,columns.join(","),selection)};
 let mut query=sqlx::query_scalar::<_,Value>(&sql).bind(Value::Object(mapped));
 if let Some(id)=id {query=query.bind(id);}
 let after=query.fetch_one(&mut *conn).await?;
 audit(conn,actor,&format!("{}_{}",if id.is_some(){"ACTUALIZAR"}else{"CREAR"},r.table.to_uppercase()),before,after.clone()).await?;
 Ok(output(r,after))
}
async fn list(r: &'static Resource, State(state): State<Arc<AppState>>, Extension(actor): Extension<UsuarioAutenticado>, Query(mut filters): Query<BTreeMap<String,String>>) -> Result<Json<Vec<Value>>,AppError> {
 let limit=filters.remove("limit").map(|v|v.parse::<i64>()).transpose().map_err(|_|invalid("limit inválido"))?.unwrap_or(100);
 let offset=filters.remove("offset").map(|v|v.parse::<i64>()).transpose().map_err(|_|invalid("offset inválido"))?.unwrap_or(0);
 if !(1..=500).contains(&limit) || offset<0 {return Err(invalid("limit debe estar entre 1 y 500; offset no puede ser negativo."));}
 let mut query=sqlx::QueryBuilder::<sqlx::Postgres>::new(format!("SELECT to_jsonb(t) AS data FROM app.{} t WHERE ({})",r.table,access::read(r,&actor)));
 for (key,value) in filters {
  if key=="q" { query.push(" AND to_jsonb(t)::text ILIKE ").push_bind(format!("%{value}%")); }
  else {
   let (_,db)=r.fields.iter().find(|(api,_)|*api==key && (api.starts_with("id") || ["estado","numero"].contains(api))).ok_or_else(||invalid("Filtro desconocido."))?;
   query.push(format!(" AND t.{db}::text = ")).push_bind(value);
  }
 }
 query.push(" ORDER BY t.id LIMIT ").push_bind(limit).push(" OFFSET ").push_bind(offset);
 let rows=query.build().fetch_all(&state.pool).await?;
 Ok(Json(rows.into_iter().map(|row|output(r,row.get("data"))).collect()))
}
async fn get_one(r: &'static Resource, State(state): State<Arc<AppState>>, Extension(actor): Extension<UsuarioAutenticado>, Path(id): Path<i64>) -> Result<Json<Value>,AppError> {
 Ok(Json(read_one(&mut *state.pool.acquire().await?,r,id,&actor).await?))
}
pub async fn create(r: &'static Resource, state: Arc<AppState>, actor: UsuarioAutenticado, body: Value) -> Result<(StatusCode,Json<Value>),AppError> {
 let mut tx=state.pool.begin().await?;
 let value=mutate(&mut tx,r,None,body,&actor).await?;
 tx.commit().await?;
 Ok((StatusCode::CREATED,Json(value)))
}
async fn update(r: &'static Resource, State(state): State<Arc<AppState>>, Extension(actor): Extension<UsuarioAutenticado>, Path(id): Path<i64>, Json(body): Json<Value>) -> Result<Json<Value>,AppError> {
 let mut tx=state.pool.begin().await?;
 let value=mutate(&mut tx,r,Some(id),body,&actor).await?;
 tx.commit().await?; Ok(Json(value))
}
async fn remove(r: &'static Resource, State(state): State<Arc<AppState>>, Extension(actor): Extension<UsuarioAutenticado>, Path(id): Path<i64>) -> Result<StatusCode,AppError> {
 if !r.delete {return Err(forbidden());}
 let mut tx=state.pool.begin().await?; context(&mut tx,&actor).await?;
 let before:Value=sqlx::query_scalar(&format!("SELECT to_jsonb(t) FROM app.{} t WHERE id=$1 FOR UPDATE",r.table)).bind(id).fetch_one(&mut *tx).await?;
 let allowed:bool=sqlx::query_scalar(&format!("SELECT {} FROM jsonb_populate_record(NULL::app.{},$1) t",access::write(r,&actor,r.create),r.table)).bind(before.clone()).fetch_one(&mut *tx).await?;
 if !allowed {return Err(forbidden());}
 access::catalog_unlocked(&mut tx,r,&before,&Map::new()).await?;
 sqlx::query(&format!("DELETE FROM app.{} WHERE id=$1",r.table)).bind(id).execute(&mut *tx).await?;
 audit(&mut tx,&actor,&format!("ELIMINAR_{}",r.table.to_uppercase()),before,Value::Null).await?;
 tx.commit().await?; Ok(StatusCode::NO_CONTENT)
}
fn mount(mut router: Router<Arc<AppState>>, path: &str, r: &'static Resource) -> Router<Arc<AppState>> {
 let mut collection=get(move|s,a,q|list(r,s,a,q));
 if r.create!=Policy::None {collection=collection.post(move|State(s):State<Arc<AppState>>,Extension(a):Extension<UsuarioAutenticado>,Json(b):Json<Value>|create(r,s,a,b));}
 let mut individual=get(move|s,a,p|get_one(r,s,a,p));
 if r.update!=Policy::None {individual=individual.patch(move|s,a,p,b|update(r,s,a,p,b)).put(move|s,a,p,b|update(r,s,a,p,b));}
 if r.delete {individual=individual.delete(move|s,a,p|remove(r,s,a,p));}
 router=router.route(path,collection).route(&format!("{path}/{{id}}"),individual);router
}
pub fn router() -> Router<Arc<AppState>> {
 let mut router=Router::new();
 for r in RESOURCES {router=mount(router,&format!("/api/{}",r.path),r);}
 for name in ["facultades","departamentos","tablas","convocatorias"] {router=mount(router,&format!("/api/admin/{name}"),resource(name));}
 router.merge(procedures::router())
}

// Responsable: Esteban | Agente: OpenCode | Modelo: GLM-5.3-Flash Free | Fecha: 2026-11-17 09:47:35-05:00
