-- Ejecutar después de 01_creacion_base_datos.sql:
--   psql -U postgres -d legajos -f 02_indices.sql
-- En pgAdmin, conectarse a legajos y ejecutar desde BEGIN hasta COMMIT.
-- Las PK y restricciones UNIQUE ya tienen índices creados automáticamente.
-- Los tres índices únicos parciales son parte de las reglas del modelo:
-- la instalación solo está completa después de ejecutar ambos archivos.
-- Se añaden índices de apoyo a FK que no estén cubiertas por el prefijo
-- de una PK, UNIQUE u otro índice de este archivo.
-- No se incluyen índices únicos de resultados de pruebas: el documento
-- los considera una regla pendiente de definición.
\set ON_ERROR_STOP on
\encoding UTF8
\connect legajos

BEGIN;
SET LOCAL search_path TO public;

CREATE UNIQUE INDEX ux_usuario_admin_activo ON Usuario (esAdministrador)
    WHERE esAdministrador = TRUE AND activo = TRUE;

CREATE UNIQUE INDEX ux_miembro_vigente ON MiembroComision (idComision, idUsuario)
    WHERE fechaTermino IS NULL;

CREATE UNIQUE INDEX ux_tabla_activa ON TablaCalificaciones (activa)
    WHERE activa = TRUE;

-- Seguridad y accesos.
CREATE INDEX ix_rolpermiso_permiso ON RolPermiso (idPermiso);
CREATE INDEX ix_usuario_rol ON Usuario (idRol);
CREATE INDEX ix_sesionusuario_usuario ON SesionUsuario (idUsuario);
CREATE INDEX ix_auditoria_sesion_usuario ON Auditoria (idSesionUsuario, idUsuario);
CREATE INDEX ix_auditoria_versiondoc ON Auditoria (idVersionDoc);

-- Docente y asignación.
CREATE INDEX ix_departamentoacademico_facultad ON DepartamentoAcademico (idFacultad);
CREATE INDEX ix_docente_departamento ON Docente (idDepartamento);
CREATE INDEX ix_registromerito_legajo ON RegistroMerito (idLegajo);
CREATE INDEX ix_registromerito_tipodocumento ON RegistroMerito (tipoDocumento);
CREATE INDEX ix_convocatoria_facultad ON Convocatoria (idFacultad);
CREATE INDEX ix_postulacion_legajo ON Postulacion (idLegajo);
CREATE INDEX ix_comisionevaluadora_convocatoria ON ComisionEvaluadora (idConvocatoria);
CREATE INDEX ix_comisionevaluadora_departamento ON ComisionEvaluadora (idDepartamento);
CREATE INDEX ix_asignacioncomision_comision ON AsignacionComision (idComision);
CREATE INDEX ix_miembrocomision_usuario ON MiembroComision (idUsuario);

-- Tabla de calificaciones: Rubro y SubRubro ya tienen UNIQUE con la FK
-- como primera columna; Item necesita su propio índice.
CREATE INDEX ix_item_subrubro ON Item (idSubRubro);

-- Evaluación.
CREATE INDEX ix_evaluacionlegajo_comisionasignada ON EvaluacionLegajo (idComisionAsignada);
CREATE INDEX ix_presentacionmerito_registromerito ON PresentacionMerito (idRegistroMerito);
CREATE INDEX ix_presentacionmerito_versiondoc ON PresentacionMerito (idVersionDoc);
CREATE INDEX ix_presentacionmerito_subrubro ON PresentacionMerito (idSubRubro);
CREATE INDEX ix_presentacionmerito_item ON PresentacionMerito (idItem);
CREATE INDEX ix_evaluacionmerito_presentacion ON EvaluacionMerito (idPresentacionM);
CREATE INDEX ix_evaluacionprueba_evaluacionlegajo ON EvaluacionPrueba (idEvaluacionLegajo);
CREATE INDEX ix_pruebaevaluaciondetalle_subrubro ON PruebaEvaluacionDetalle (idSubRubro);
CREATE INDEX ix_pruebaevaluaciondetalle_item ON PruebaEvaluacionDetalle (idItem);
CREATE INDEX ix_pruebaevaluaciondetalle_prueba ON PruebaEvaluacionDetalle (idPruebaEvaluacion);
CREATE INDEX ix_ajustepuntaje_pruebadetalle ON AjustePuntaje (idEPruebaDetalle);
CREATE INDEX ix_ajustepuntaje_evalmerito ON AjustePuntaje (idEvalMerito);

-- Las FK de documentación ya están cubiertas por sus restricciones UNIQUE.
COMMIT;
