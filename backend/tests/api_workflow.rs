//! Prueba de integración de servicios usados por las rutas; todo se revierte.
use backend::{api::{self, procedures::{self, Calificar}}, entities::sesion::UsuarioAutenticado};
use serde_json::{json,Value};
use sqlx::{PgConnection, Row};
async fn actor(conn:&mut PgConnection, admin:bool)->Result<UsuarioAutenticado,Box<dyn std::error::Error>> {
 let role:i16=sqlx::query_scalar("SELECT id FROM app.rol ORDER BY id LIMIT 1").fetch_one(&mut *conn).await?;
 let id:i32=if admin { sqlx::query_scalar("SELECT id FROM app.usuario WHERE esadministrador AND activo LIMIT 1").fetch_one(&mut *conn).await? } else { sqlx::query_scalar("INSERT INTO app.usuario(idrol,nombreusuario,contrasenahash,activo,esadministrador) VALUES($1,$2,'NO_ES_CREDENCIAL',true,false) RETURNING id").bind(role).bind(format!("api-test-{}",uuid::Uuid::new_v4())).fetch_one(&mut *conn).await? };
 let session:i64=sqlx::query_scalar("INSERT INTO app.sesionusuario(idusuario,iniciadaen) VALUES($1,date_trunc('second',clock_timestamp())-interval '1 second') RETURNING id").bind(id).fetch_one(conn).await?;
 Ok(UsuarioAutenticado{usuario_id:id,sesion_id:session,nombre:"Prueba API".into(),rol_activo:"Administrador".into(),es_administrador:true,docente_id:None})
}
#[tokio::test]
#[ignore="requiere DATABASE_URL y migraciones aplicadas; ejecuta ROLLBACK"]
async fn alta_catalogo_y_calificacion_por_procedure()->Result<(),Box<dyn std::error::Error>> {
 dotenvy::dotenv().ok();
 let pool=sqlx::PgPool::connect(&std::env::var("DATABASE_URL")?).await?;
 let mut tx=pool.begin().await?;
 let admin=actor(&mut tx,true).await?;
 let outsider=actor(&mut tx,false).await?;
 let dep:i16=sqlx::query_scalar("SELECT id FROM app.departamentoacademico ORDER BY id LIMIT 1").fetch_one(&mut *tx).await?;
 let unique=uuid::Uuid::new_v4();
 let body=json!({"id_departamento":dep,"categoria":"AUXILIAR","dni":"98009991","nombres":"Prueba","apellidos":"API","correo_institucional":format!("{unique}@example.invalid"),"modalidad":"Nombrado","fecha_nombramiento":"2000-01-01"});
 let doc=api::mutate(&mut tx,api::resource("docentes"),None,body,&admin).await.map_err(|e|format!("alta docente: {e:?}"))?;
 let docid=doc["id"].as_i64().unwrap() as i32;
 assert_eq!(doc["categoria"],"AUXILIAR");
 let changed=api::mutate(&mut tx,api::resource("docentes"),Some(docid as i64),json!({"nombres":"Prueba editada"}),&admin).await.map_err(|e|format!("editar: {e:?}"))?;
 assert_eq!(changed["nombres"],"Prueba editada");
 let row=sqlx::query("CALL app.sp_registrar_legajo_completo($1,DATE '2000-01-01','[]'::jsonb,$2,$3,NULL::jsonb)").bind(docid).bind(admin.usuario_id).bind(admin.sesion_id).fetch_one(&mut *tx).await?;
 let result:Value=row.get("p_resultado");let legajo=result["idLegajo"].as_i64().unwrap();
 let mut teacher=admin.clone();teacher.rol_activo="Docente".into();teacher.docente_id=Some(docid);teacher.es_administrador=false;
 assert!(api::mutate(&mut tx,api::resource("docentes"),None,json!({"nombres":"No autorizado"}),&teacher).await.is_err());
 let merit=api::mutate(&mut tx,api::resource("meritos"),None,json!({"id_legajo":legajo,"descripcion":"Grado de doctor","fecha_merito":"2020-01-01"}),&teacher).await.map_err(|e|format!("mérito: {e:?}"))?;
 let file=api::mutate(&mut tx,api::resource("documentos"),None,json!({"id_registro_merito":merit["id"],"numero_version":1,"nombre_archivo":"prueba.pdf","ruta_archivo":"pruebas/no-existe.pdf"}),&teacher).await.map_err(|e|format!("documento: {e:?}"))?;
 let fac:i16=sqlx::query_scalar("SELECT idfacultad FROM app.departamentoacademico WHERE id=$1").bind(dep).fetch_one(&mut *tx).await?;
 let tabla:i16=sqlx::query_scalar("SELECT id FROM app.tablacalificaciones ORDER BY id LIMIT 1").fetch_one(&mut *tx).await?;
 let convocatoria=api::mutate(&mut tx,api::resource("convocatorias"),None,json!({"id_facultad":fac,"id_tabla_calificacion":tabla,"tipo_proceso":false,"fecha_apertura":"2020-01-01T00:00:00Z","estado":"0"}),&admin).await.map_err(|e|format!("convocatoria: {e:?}"))?;
 let post=api::mutate(&mut tx,api::resource("postulaciones"),None,json!({"id_convocatoria":convocatoria["id"],"id_legajo":legajo}),&teacher).await.map_err(|e|format!("postulación: {e:?}"))?;
 let item:i16=sqlx::query_scalar("SELECT s.id FROM app.subrubro s JOIN app.rubro r ON r.id=s.idrubro WHERE r.idtablacalificacion=$1 AND r.numero=1 AND s.orden=3").bind(tabla).fetch_one(&mut *tx).await?;
 let presentation=api::mutate(&mut tx,api::resource("presentaciones"),None,json!({"id_postulacion":post["id"],"id_registro_merito":merit["id"],"id_version_doc":file["id"],"id_sub_rubro":item,"cantidad_declarada":1}),&teacher).await.map_err(|e|format!("presentación: {e:?}"))?;
 assert!(api::mutate(&mut tx,api::resource("meritos"),Some(merit["id"].as_i64().unwrap()),json!({"descripcion":"Cambiar historia"}),&teacher).await.is_err());
 let com=api::mutate(&mut tx,api::resource("comisiones"),None,json!({"id_convocatoria":convocatoria["id"],"id_departamento":dep}),&admin).await.map_err(|e|format!("comisión: {e:?}"))?;
 api::mutate(&mut tx,api::resource("miembros-comision"),None,json!({"id_comision":com["id"],"id_usuario":admin.usuario_id,"cargo":"Presidente","fecha_incorporacion":"2020-01-01"}),&admin).await.map_err(|e|format!("miembro: {e:?}"))?;
 let assignment=api::mutate(&mut tx,api::resource("asignaciones-comision"),None,json!({"id_postulacion":post["id"],"id_comision":com["id"],"fecha":"2026-11-12"}),&admin).await.map_err(|e|format!("asignación: {e:?}"))?;
 let eval=api::mutate(&mut tx,api::resource("evaluaciones"),None,json!({"id_comision_asignada":assignment["id"]}),&admin).await.map_err(|e|format!("evaluación: {e:?}"))?;
 let eid=eval["id"].as_i64().unwrap() as i32;
 api::mutate(&mut tx,api::resource("validaciones"),None,json!({"id_presentacion_m":presentation["id"],"decision":true}),&admin).await.map_err(|e|format!("validación: {e:?}"))?;
 // Guardado del rubro mediante el CALL real: también genera la evaluación de mérito.
 let score=procedures::calificar(&mut tx,&admin,eid,1,Calificar{decisiones:json!({"meritos":[{"idPresentacion":presentation["id"],"cantidadAcreditada":1,"aceptar":true}]})}).await.map_err(|e|format!("calificar: {e:?}"))?;
 assert_eq!(score["puntaje"].as_f64(),Some(25.0),"{score}");
 let n:i64=sqlx::query_scalar("SELECT count(*) FROM app.evaluacionmerito WHERE idevaluacionlegajo=$1 AND fechaevaluacion IS NOT NULL").bind(eid).fetch_one(&mut *tx).await?;assert_eq!(n,1);
 // No se puede fijar un puntaje por el CRUD ni suplantar los IDs de sesión.
 assert!(api::mutate(&mut tx,api::resource("pruebas"),None,json!({"id_evaluacion_legajo":eid,"denominacion":"CLASE MAGISTRAL","puntaje_total":99}),&admin).await.is_err());
 let mut foreign=outsider.clone();foreign.rol_activo="Comisión de Evaluación".into();foreign.es_administrador=false;
 assert!(matches!(api::read_one(&mut tx,api::resource("meritos"),merit["id"].as_i64().unwrap(),&foreign).await,Err(backend::error::AppError::NoEncontrado(_))));
 // Cada política de lectura se compila contra el esquema real, aun con tablas vacías.
 for r in api::resources::RESOURCES {
  for a in [&teacher,&outsider] {
   let mut a=a.clone();a.rol_activo="Comisión de Evaluación".into();a.es_administrador=false;
   let result=api::read_one(&mut tx,r,-1,&a).await;
   assert!(matches!(result,Err(backend::error::AppError::NoEncontrado(_))),"{}: {result:?}",r.path);
  }
 }
 sqlx::query("SELECT app.comprobar_reglas_implementacion()").execute(&mut *tx).await?;
 sqlx::query("SAVEPOINT forbidden_score").execute(&mut *tx).await?;
 assert!(matches!(procedures::calificar(&mut tx,&outsider,eid,1,Calificar{decisiones:json!({})}).await,Err(backend::error::AppError::Prohibido(_))));
 sqlx::query("ROLLBACK TO SAVEPOINT forbidden_score").execute(&mut *tx).await?;
 tx.rollback().await?;
 Ok(())
}
#[test]
fn router_sin_conflictos(){ let _=api::router(); }
