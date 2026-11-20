use super::*;
use chrono::NaiveDate;
use rust_decimal::Decimal;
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

/// Cuerpo de POST /api/tablas/{id}/versionar. Campos opcionales: si se omiten,
/// se copian de la versión vigente.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct VersionarTabla {
    pub resolucion: Option<String>,
    pub fecha_en_vigencia: Option<String>,
    pub fecha_cese: Option<String>,
    pub activa: Option<bool>,
    pub puntaje_minimo: Option<String>,
}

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
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct FiltrosActividad { q:Option<String>, id:Option<String>, usuario_id:Option<String>, usuario:Option<String>, operacion:Option<String>, desde:Option<String>, hasta:Option<String>, limit:Option<i64>, offset:Option<i64> }

/// Valor de filtro para enlazar los parámetros en el mismo orden en que se compone el SQL.
enum Filtro { Texto(String), Numero(i64), IdUsuario(i32), Fecha(NaiveDate) }

/// Vista de Actividad: cada fila incluye usuario (cuenta y nombre), sesión y
/// antes/después; de estos últimos se eliminan las claves de contraseña antes de
/// serializar para no filtrar hashes. Filtros: q, id, usuario_id, usuario,
/// operacion, desde/hasta, limit/offset.
async fn actividad(State(state):State<Arc<AppState>>,Extension(actor):Extension<UsuarioAutenticado>,Query(f):Query<FiltrosActividad>)->Result<Json<Vec<Value>>,AppError>{
 if actor.rol_activo=="Docente"{return Err(forbidden());}
 let limite=f.limit.unwrap_or(200).clamp(1,500);
 let salto=f.offset.unwrap_or(0).max(0);
 let patron=|v:&String|format!("%{}%",v.trim().replace('%',"\\%").replace('_',"\\_"));
 let fecha=|v:&String,campo:&str|NaiveDate::parse_from_str(v.trim(),"%Y-%m-%d").map_err(|_|invalid(&format!("Fecha inválida en {campo} (usa aaaa-mm-dd).")));
 let entero=|v:&String,campo:&str|v.trim().parse::<i64>().map_err(|_|invalid(&format!("{campo} debe ser un número entero.")));

 let mut numero=0usize;
 let mut filtros:Vec<(String,Filtro)>=Vec::new();
 // Acceso: el Administrador ve toda la actividad; los demás roles, la propia.
 if actor.rol_activo!="Administrador"{
  numero+=1;filtros.push((format!("a.idusuario=${numero}"),Filtro::IdUsuario(actor.usuario_id)));
 }
 if let Some(v)=&f.id{entero(v,"id")?;numero+=1;filtros.push((format!("a.id::text ILIKE ${numero}"),Filtro::Texto(patron(v))));}
 if let Some(v)=&f.usuario_id{let n=entero(v,"usuario_id")?;numero+=1;filtros.push((format!("a.idusuario=${numero}"),Filtro::Numero(n)));}
 if let Some(v)=&f.usuario{numero+=1;filtros.push((format!("(u.nombreusuario ILIKE ${numero} OR COALESCE(d.nombres||' '||d.apellidos,'') ILIKE ${numero})"),Filtro::Texto(patron(v))));}
 if let Some(v)=&f.operacion{numero+=1;filtros.push((format!("a.accion ILIKE ${numero}"),Filtro::Texto(patron(v))));}
 if let Some(v)=&f.q{numero+=1;filtros.push((format!("(a.id::text ILIKE ${numero} OR a.accion ILIKE ${numero} OR u.nombreusuario ILIKE ${numero} OR COALESCE(d.nombres||' '||d.apellidos,'') ILIKE ${numero})"),Filtro::Texto(patron(v))));}
 if let Some(v)=&f.desde{let d=fecha(v,"desde")?;numero+=1;filtros.push((format!("a.fechahora::date>=${numero}"),Filtro::Fecha(d)));}
 if let Some(v)=&f.hasta{let d=fecha(v,"hasta")?;numero+=1;filtros.push((format!("a.fechahora::date<=${numero}"),Filtro::Fecha(d)));}

 let sql=format!(
  "SELECT jsonb_build_object('id',a.id,'usuario_id',a.idusuario,'nombre_usuario',u.nombreusuario,'usuario_nombre',COALESCE(d.nombres||' '||d.apellidos,u.nombreusuario),'sesion_id',a.idsesionusuario,'operacion',a.accion,'fecha_hora',a.fechahora,'version_documento_id',a.idversiondoc,'antes',CASE WHEN jsonb_typeof(a.antes)='object' THEN a.antes-'contrasenahash'-'contrasenaHash'-'password' ELSE a.antes END,'despues',CASE WHEN jsonb_typeof(a.despues)='object' THEN a.despues-'contrasenahash'-'contrasenaHash'-'password' ELSE a.despues END) \
   FROM app.auditoria a JOIN app.usuario u ON u.id=a.idusuario LEFT JOIN app.docente d ON d.id=u.iddocente \
   WHERE {} ORDER BY a.id DESC LIMIT ${} OFFSET ${}",
  if filtros.is_empty(){"TRUE".to_string()}else{filtros.iter().map(|(c,_)|c.clone()).collect::<Vec<_>>().join(" AND ")},
  numero+1,numero+2);
 let mut consulta=sqlx::query_scalar::<_,Value>(&sql);
 for (_,valor) in filtros.iter(){
  consulta=match valor{
   Filtro::Texto(v)=>consulta.bind(v.clone()),
   Filtro::Numero(v)=>consulta.bind(*v),
   Filtro::IdUsuario(v)=>consulta.bind(*v),
   Filtro::Fecha(v)=>consulta.bind(*v),
  };
 }
 let rows=consulta.bind(limite).bind(salto).fetch_all(&state.pool).await?;Ok(Json(rows))
}
// POST /api/tablas/{id}/versionar — clona la tabla con su árbol rubros/subrubros/items,
// desactiva la versión anterior si la nueva pasa a ser vigente, y audita la operación.
async fn versionar(
    State(state): State<Arc<AppState>>,
    Extension(actor): Extension<UsuarioAutenticado>,
    Path(id): Path<i16>,
    Json(body): Json<VersionarTabla>,
) -> Result<Json<Value>, AppError> {
    actor.exigir_rol("Administrador")?;
    let mut tx = state.pool.begin().await?;
    context(&mut tx, &actor).await?;

    // JSON original (antes de los cambios) para la auditoría y como fuente de valores por defecto
    let original_json: Value = sqlx::query_scalar("SELECT to_jsonb(t) FROM app.TablaCalificaciones t WHERE id = $1")
        .bind(id)
        .fetch_one(&mut *tx)
        .await?;
    let orig = original_json.as_object().ok_or_else(|| invalid("La tabla no existe o no se pudo leer."))?;

    let nueva_version: i64 = orig.get("version").and_then(|v| v.as_i64()).unwrap_or(1) + 1;

    // Campos: usar body o copiar del original
    let resolucion = body.resolucion.clone().unwrap_or_else(|| orig.get("resolucion").and_then(|v| v.as_str()).unwrap_or("").to_string());
    let fecha_envigencia: chrono::NaiveDate = body.fecha_en_vigencia
        .as_deref()
        .and_then(|s| chrono::NaiveDate::parse_from_str(s, "%Y-%m-%d").ok())
        .or_else(|| orig.get("fechaenvigencia").and_then(|v| v.as_str()).and_then(|s| chrono::NaiveDate::parse_from_str(s, "%Y-%m-%d").ok()))
        .unwrap_or_default();
    let fecha_cese: Option<chrono::NaiveDate> = body.fecha_cese
        .as_deref()
        .and_then(|s| chrono::NaiveDate::parse_from_str(s, "%Y-%m-%d").ok());
    let activa: bool = body.activa.unwrap_or_else(|| orig.get("activa").and_then(|v| v.as_bool()).unwrap_or(false));
    let puntaje_minimo: Decimal = body.puntaje_minimo
        .as_deref()
        .and_then(|s| s.parse::<Decimal>().ok())
        .or_else(|| orig.get("puntajeminimo").and_then(|v| v.as_str()).and_then(|s| s.parse::<Decimal>().ok()))
        .unwrap_or_default();

    // Si la nueva es vigente, desactivar la anterior
    if activa {
        sqlx::query("UPDATE app.TablaCalificaciones SET activa = FALSE, fechaCese = CURRENT_DATE, fechaActualizacion = CURRENT_TIMESTAMP WHERE id = $1 AND activa = TRUE")
            .bind(id)
            .execute(&mut *tx)
            .await?;
    }

    // Insertar nueva versión
    let nueva_id: i16 = sqlx::query_scalar(
        "INSERT INTO app.TablaCalificaciones (resolucion, fechaEnVigencia, fechaCese, activa, puntajeMinimo, version, idTablaOrigen, fechaCreacion, fechaActualizacion)
         VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         RETURNING id"
    )
    .bind(&resolucion)
    .bind(fecha_envigencia)
    .bind(fecha_cese)
    .bind(activa)
    .bind(&puntaje_minimo)
    .bind(nueva_version)
    .bind(id)
    .fetch_one(&mut *tx)
    .await?;

    // Clonar Rubros -> SubRubros -> Items
    let rubros: Vec<(i16, i32, String, Decimal, bool, Option<Value>)> =
        sqlx::query_as("SELECT id, numero, denominacion, puntajemaximo, modoacumulacion, instrucciones FROM app.Rubro WHERE idtablacalificacion = $1 ORDER BY numero")
            .bind(id)
            .fetch_all(&mut *tx)
            .await?;

    for (rubro_id, numero, denominacion, puntaje_maximo, modo_acumulacion, instrucciones) in rubros {
        let nuevo_rubro_id: i16 = sqlx::query_scalar(
            "INSERT INTO app.Rubro (idtablacalificacion, numero, denominacion, puntajemaximo, modoacumulacion, instrucciones)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id"
        )
        .bind(nueva_id)
        .bind(numero)
        .bind(&denominacion)
        .bind(&puntaje_maximo)
        .bind(modo_acumulacion)
        .bind(instrucciones)
        .fetch_one(&mut *tx)
        .await?;

        let subrubros: Vec<(i16, String, i16, Decimal, bool, Option<Value>)> =
            sqlx::query_as("SELECT id, descripcion, orden, puntajemaximo, modoacumulacion, instrucciones FROM app.SubRubro WHERE idrubro = $1 ORDER BY orden")
                .bind(rubro_id)
                .fetch_all(&mut *tx)
                .await?;

        for (sub_id, descripcion, orden, puntaje_maximo_s, modo_acumulacion_s, instrucciones_s) in subrubros {
            let nuevo_sub_id: i16 = sqlx::query_scalar(
                "INSERT INTO app.SubRubro (idrubro, descripcion, orden, puntajemaximo, modoacumulacion, instrucciones)
                 VALUES ($1, $2, $3, $4, $5, $6) RETURNING id"
            )
            .bind(nuevo_rubro_id)
            .bind(&descripcion)
            .bind(orden)
            .bind(&puntaje_maximo_s)
            .bind(modo_acumulacion_s)
            .bind(instrucciones_s)
            .fetch_one(&mut *tx)
            .await?;

            let items: Vec<(String, String, Decimal, Option<Decimal>, Option<Decimal>)> =
                sqlx::query_as("SELECT unidad, descripcion, puntajeporunidad, limiteaplicable, bonificacionporunidad FROM app.Item WHERE idsubrubro = $1")
                    .bind(sub_id)
                    .fetch_all(&mut *tx)
                    .await?;

            for (unidad, descripcion_it, puntaje_por_unidad, limite_aplicable, bonificacion_por_unidad) in items {
                sqlx::query(
                    "INSERT INTO app.Item (idsubrubro, unidad, descripcion, puntajeporunidad, limiteaplicable, bonificacionporunidad)
                     VALUES ($1, $2, $3, $4, $5, $6)"
                )
                .bind(nuevo_sub_id)
                .bind(&unidad)
                .bind(&descripcion_it)
                .bind(&puntaje_por_unidad)
                .bind(limite_aplicable.as_ref())
                .bind(bonificacion_por_unidad.as_ref())
                .execute(&mut *tx)
                .await?;
            }
        }
    }

    // Auditar
    let despues: Value = sqlx::query_scalar("SELECT to_jsonb(t) FROM app.TablaCalificaciones t WHERE id = $1")
        .bind(nueva_id)
        .fetch_one(&mut *tx)
        .await?;

    audit(&mut tx, &actor, "VERSIONAR_TABLA", original_json, despues.clone()).await?;

    tx.commit().await?;
    Ok(Json(despues))
}

pub fn router()->Router<Arc<AppState>>{
 Router::new()
 .route("/api/evaluaciones/{id}/rubros/{rubro}/calificar",post(calcular))
 .route("/api/evaluaciones/{id}/recalcular",post(recalcular))
 .route("/api/evaluaciones/{id}/cerrar",post(cerrar))
 .route("/api/legajos/completo",post(registrar))
 .route("/api/docentes/{id}/resultados",get(resultados))
 .route("/api/tablas/{id}/catalogo",get(catalogo))
 .route("/api/tablas/{id}/versionar",post(versionar))
 .route("/api/informes/{id}/publicar",post(publicar))
 .route("/api/actividad",get(actividad))
}

// Responsable: Esteban | Agente: OpenCode | Modelo: GLM-5.3-Flash Free | Fecha: 2026-11-17 09:18:46-05:00

