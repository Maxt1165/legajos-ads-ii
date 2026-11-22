use super::*;
fn member(actor: &UsuarioAutenticado, commission: &str) -> String {
 format!("EXISTS(SELECT 1 FROM app.miembrocomision mc WHERE mc.idcomision={commission} AND mc.idusuario={} AND mc.fechaincorporacion<=CURRENT_DATE AND (mc.fechatermino IS NULL OR mc.fechatermino>CURRENT_DATE))",actor.usuario_id)
}
fn legajo(r: &Resource) -> Option<String> {
 Some(match r.path {
 "legajos"=>"t.id".into(),
 "meritos"=>"t.idlegajo".into(),
 "documentos"=>"(SELECT idlegajo FROM app.registromerito WHERE id=t.idregistromerito)".into(),
 "postulaciones"=>"t.idlegajo".into(),
 "presentaciones"=>"(SELECT idlegajo FROM app.postulacion WHERE id=t.idpostulacion)".into(),
 "validaciones"=>"(SELECT p.idlegajo FROM app.presentacionmerito pm JOIN app.postulacion p ON p.id=pm.idpostulacion WHERE pm.id=t.idpresentacionm)".into(),
 "observaciones"=>"(SELECT p.idlegajo FROM app.validaciondocumento v JOIN app.presentacionmerito pm ON pm.id=v.idpresentacionm JOIN app.postulacion p ON p.id=pm.idpostulacion WHERE v.id=t.idvalidacion)".into(),
 "subsanaciones"=>"(SELECT p.idlegajo FROM app.observaciondocumental o JOIN app.validaciondocumento v ON v.id=o.idvalidacion JOIN app.presentacionmerito pm ON pm.id=v.idpresentacionm JOIN app.postulacion p ON p.id=pm.idpostulacion WHERE o.id=t.idobservaciondocumental)".into(),
 "reclamos"=>"(SELECT p.idlegajo FROM app.informeevaluacion ie JOIN app.evaluacionlegajo el ON el.id=ie.idevaluacionlegajo JOIN app.asignacioncomision ac ON ac.id=el.idcomisionasignada JOIN app.postulacion p ON p.id=ac.idpostulacion WHERE ie.id=t.idinformeevaluacion)".into(),
 _=>return None })
}
fn evaluation_match(r: &Resource) -> String {
 match r.path {
 "evaluaciones"=>"e.idcomisionasignada=t.idcomisionasignada".into(),
 "evaluaciones-merito"|"pruebas"|"informes"=>"e.id=t.idevaluacionlegajo".into(),
 "detalles-prueba"=>"e.id=(SELECT idevaluacionlegajo FROM app.evaluacionprueba WHERE id=t.idpruebaevaluacion)".into(),
 "ajustes"=>"e.id=COALESCE((SELECT idevaluacionlegajo FROM app.evaluacionmerito WHERE id=t.idevalmerito),(SELECT p.idevaluacionlegajo FROM app.pruebaevaluaciondetalle d JOIN app.evaluacionprueba p ON p.id=d.idpruebaevaluacion WHERE d.id=t.idepruebadetalle))".into(),
 "validaciones"=>"ac.idpostulacion=(SELECT idpostulacion FROM app.presentacionmerito WHERE id=t.idpresentacionm)".into(),
 "observaciones"=>"ac.idpostulacion=(SELECT pm.idpostulacion FROM app.validaciondocumento v JOIN app.presentacionmerito pm ON pm.id=v.idpresentacionm WHERE v.id=t.idvalidacion)".into(),
 "subsanaciones"=>"ac.idpostulacion=(SELECT pm.idpostulacion FROM app.observaciondocumental o JOIN app.validaciondocumento v ON v.id=o.idvalidacion JOIN app.presentacionmerito pm ON pm.id=v.idpresentacionm WHERE o.id=t.idobservaciondocumental)".into(),
 _=>"FALSE".into() }
}
fn evaluator(r: &Resource, actor: &UsuarioAutenticado, open: bool) -> String {
 if r.path=="evaluaciones" && open {
  return format!("EXISTS(SELECT 1 FROM app.asignacioncomision ac WHERE ac.id=t.idcomisionasignada AND {} AND NOT EXISTS(SELECT 1 FROM app.evaluacionlegajo e WHERE e.idcomisionasignada=ac.id))",member(actor,"ac.idcomision"));
 }
 format!("EXISTS(SELECT 1 FROM app.evaluacionlegajo e JOIN app.asignacioncomision ac ON ac.id=e.idcomisionasignada WHERE ({}) AND {} {})", evaluation_match(r),member(actor,"ac.idcomision"),if open{"AND e.fechaconclusion IS NULL"}else{""})
}
pub fn read(r: &Resource, actor: &UsuarioAutenticado) -> String {
 if actor.rol_activo=="Administrador" {return "TRUE".into();}
 if ["facultades","departamentos","tablas","rubros","subrubros","items","tipos-documento","convocatorias"].contains(&r.path) {return "TRUE".into();}
 if let Some(l)=legajo(r) {
  return format!("EXISTS(SELECT 1 FROM app.legajo l WHERE l.id={l} AND (l.iddocente={} OR EXISTS(SELECT 1 FROM app.postulacion p JOIN app.asignacioncomision ac ON ac.idpostulacion=p.id WHERE p.idlegajo=l.id AND {})))",actor.docente_id.unwrap_or(-1),member(actor,"ac.idcomision"));
 }
 match r.path {
 "docentes"=>format!("t.id={} OR EXISTS(SELECT 1 FROM app.legajo l JOIN app.postulacion p ON p.idlegajo=l.id JOIN app.asignacioncomision ac ON ac.idpostulacion=p.id WHERE l.iddocente=t.id AND {})",actor.docente_id.unwrap_or(-1),member(actor,"ac.idcomision")),
 "comisiones"=>member(actor,"t.id"),
 "miembros-comision"|"asignaciones-comision"=>member(actor,"t.idcomision"),
 _=>evaluator(r,actor,false) }
}
pub fn write(r: &Resource, actor: &UsuarioAutenticado, policy: Policy) -> String {
 match policy {
 Policy::None=>"FALSE".into(),
 Policy::Admin=>if actor.rol_activo=="Administrador"{"TRUE"}else{"FALSE"}.into(),
 Policy::Commission=>evaluator(r,actor,true),
 Policy::Owner=>{
  let Some(l)=legajo(r) else{return "FALSE".into();};
  let owner=if actor.rol_activo=="Administrador"{"TRUE".into()}else{format!("l.iddocente={}",actor.docente_id.unwrap_or(-1))};
  let history=match r.path {
   "meritos"=>"AND NOT EXISTS(SELECT 1 FROM app.presentacionmerito pm WHERE pm.idregistromerito=t.id)",
   "documentos"=>"AND NOT EXISTS(SELECT 1 FROM app.presentacionmerito pm WHERE pm.idversiondoc=t.id) AND NOT EXISTS(SELECT 1 FROM app.subsanacion s WHERE s.idversiondocumento=t.id)",
   "presentaciones"=>"AND NOT EXISTS(SELECT 1 FROM app.asignacioncomision ac JOIN app.evaluacionlegajo e ON e.idcomisionasignada=ac.id WHERE ac.idpostulacion=t.idpostulacion)",
   "subsanaciones"=>"AND EXISTS(SELECT 1 FROM app.observaciondocumental o JOIN app.validaciondocumento v ON v.id=o.idvalidacion JOIN app.presentacionmerito pm ON pm.id=v.idpresentacionm JOIN app.versiondocumento vd ON vd.id=t.idversiondocumento WHERE o.id=t.idobservaciondocumental AND NOT o.estado AND (o.fechalimite IS NULL OR o.fechalimite>=CURRENT_TIMESTAMP) AND vd.idregistromerito=pm.idregistromerito)",
   "reclamos"=>"AND EXISTS(SELECT 1 FROM app.informeevaluacion ie WHERE ie.id=t.idinformeevaluacion AND ie.estadopublicacion)",
   _=>""};
  format!("EXISTS(SELECT 1 FROM app.legajo l WHERE l.id={l} AND ({owner})) {history}")
 }
 }
}
pub async fn catalog_unlocked(conn: &mut PgConnection, r: &Resource, before: &Value, mapped: &Map<String,Value>) -> Result<(),AppError> {
 let key=match r.path {
 "tablas"=>"t.id",
 "rubros"=>"t.idtablacalificacion",
 "subrubros"=>"(SELECT idtablacalificacion FROM app.rubro WHERE id=t.idrubro)",
 "items"=>"(SELECT r.idtablacalificacion FROM app.subrubro s JOIN app.rubro r ON r.id=s.idrubro WHERE s.id=t.idsubrubro)",
 _=>return Ok(())};
 let candidate=if before.is_null(){Value::Object(mapped.clone())}else{before.clone()};
 let locked:bool=sqlx::query_scalar(&format!("SELECT EXISTS(SELECT 1 FROM app.convocatoria c WHERE c.idtablacalificacion={key}) FROM jsonb_populate_record(NULL::app.{},$1) t",r.table)).bind(candidate).fetch_one(conn).await?;
 if locked {return Err(invalid("La tabla ya está vinculada a una convocatoria; crea una versión nueva."));}
 Ok(())
}
