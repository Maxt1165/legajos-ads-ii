-- VERIFICACIÓN, NO MIGRACIÓN. Ejecutar solo en una base de prueba con 00, 01, 02 y 03.
-- Los datos ficticios se revierten al final. Las secuencias pueden avanzar.
-- BEGIN/ROLLBACK pertenecen a esta prueba, no a los archivos de migración.
BEGIN;
SET LOCAL search_path TO pg_catalog;

DO $$
DECLARE
    facultad_id SMALLINT;
    departamento_id SMALLINT;
    docente_id INT;
    rol_id SMALLINT;
    usuario_id INT;
    sesion_id BIGINT;
    legajo_id INT;
    registro_id INT;
    version_id SMALLINT;
    tabla_id SMALLINT;
    rubro_id SMALLINT;
    subrubro_id SMALLINT;
    item_id SMALLINT;
    convocatoria_id INT;
    postulacion_id INT;
    comision_id INT;
    asignacion_id INT;
    evaluacion_id INT;
    presentacion_id INT;
    evaluacion_merito_id INT;
    validacion_id INT;
    ajuste_id INT;
    instante TIMESTAMPTZ := date_trunc('second', clock_timestamp());
BEGIN
    IF (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
        WHERE n.nspname='app' AND c.relkind='r') <> 33 THEN
        RAISE EXCEPTION 'Se esperan 32 tablas del modelo y una tabla técnica.';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
        WHERE n.nspname='public' AND c.relkind IN ('r','S','v','m'))
       OR EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
        WHERE n.nspname='public') THEN
        RAISE EXCEPTION 'La instalación creó objetos en public.';
    END IF;
    IF (SELECT count(*) FROM app.ControlReglasImplementacion) <> 1 THEN
        RAISE EXCEPTION 'Falta la fila de control inicializada en 03.';
    END IF;

    INSERT INTO app.Facultad(codigoFacultad,nombre)
    VALUES ('TST','SOLO PRUEBA FACULTAD') RETURNING id INTO facultad_id;
    INSERT INTO app.DepartamentoAcademico(idFacultad,nombre)
    VALUES (facultad_id,'SOLO PRUEBA DEPARTAMENTO') RETURNING id INTO departamento_id;
    INSERT INTO app.Docente(idDepartamento,categoria,dni,nombres,apellidos,
        correoInstitucional,modalidad,fechaNombramiento,fechaAuxiliar)
    VALUES (departamento_id,'AUXILIAR','00000000','Prueba','SQL',
        'solo-prueba@example.invalid','PRUEBA',DATE '2000-01-01',DATE '2000-01-01')
    RETURNING id INTO docente_id;
    INSERT INTO app.Rol(nombre) VALUES ('SOLO PRUEBA ROL') RETURNING id INTO rol_id;
    INSERT INTO app.Usuario(idRol,idDocente,nombreUsuario,contrasenaHash)
    VALUES (rol_id,docente_id,'solo_prueba_sql','NO_ES_UNA_CREDENCIAL')
    RETURNING id INTO usuario_id;
    INSERT INTO app.SesionUsuario(idUsuario,iniciadaEn)
    VALUES (usuario_id,instante) RETURNING id INTO sesion_id;
    INSERT INTO app.Legajo(idDocente,fechaApertura)
    VALUES (docente_id,DATE '2000-01-01') RETURNING id INTO legajo_id;
    INSERT INTO app.RegistroMerito(idLegajo,descripcion,fechaMerito)
    VALUES (legajo_id,'SOLO PRUEBA MERITO',DATE '2001-01-01') RETURNING id INTO registro_id;
    INSERT INTO app.VersionDocumento(idRegistroMerito,numeroVersion,nombreArchivo,rutaArchivo)
    VALUES (registro_id,1,'solo-prueba.pdf','solo-prueba/archivo.pdf') RETURNING id INTO version_id;
    INSERT INTO app.TablaCalificaciones(resolucion,fechaEnVigencia,activa,puntajeMinimo)
    VALUES ('SOLO PRUEBA NO OFICIAL',DATE '2000-01-01',TRUE,55) RETURNING id INTO tabla_id;
    INSERT INTO app.Rubro(idTablaCalificacion,numero,denominacion,puntajeMaximo,modoAcumulacion)
    VALUES (tabla_id,1,'SOLO PRUEBA RUBRO',25,FALSE) RETURNING id INTO rubro_id;
    INSERT INTO app.SubRubro(idRubro,descripcion,orden,puntajeMaximo,modoAcumulacion)
    VALUES (rubro_id,'SOLO PRUEBA SUBRUBRO',1,25,FALSE) RETURNING id INTO subrubro_id;
    INSERT INTO app.Item(idSubRubro,unidad,descripcion,puntajePorUnidad)
    VALUES (subrubro_id,'0','SOLO PRUEBA ITEM',15) RETURNING id INTO item_id;
    INSERT INTO app.Convocatoria(idFacultad,idTablaCalificacion,tipoProceso,fechaApertura,estado)
    VALUES (facultad_id,tabla_id,FALSE,instante-INTERVAL '1 day','0') RETURNING id INTO convocatoria_id;
    INSERT INTO app.Postulacion(idConvocatoria,idLegajo,fechaHora,estado)
    VALUES (convocatoria_id,legajo_id,instante,'1') RETURNING id INTO postulacion_id;
    INSERT INTO app.ComisionEvaluadora(idConvocatoria,idDepartamento)
    VALUES (convocatoria_id,departamento_id) RETURNING id INTO comision_id;
    INSERT INTO app.AsignacionComision(idPostulacion,idComision,fecha)
    VALUES (postulacion_id,comision_id,CURRENT_DATE) RETURNING id INTO asignacion_id;
    INSERT INTO app.EvaluacionLegajo(idComisionAsignada,fechaInicio,estado)
    VALUES (asignacion_id,instante,'0') RETURNING id INTO evaluacion_id;
    INSERT INTO app.PresentacionMerito(idPostulacion,idRegistroMerito,idVersionDoc,
        idItem,cantidadDeclarada,fechaPresentacion)
    VALUES (postulacion_id,registro_id,version_id,item_id,1,instante) RETURNING id INTO presentacion_id;
    INSERT INTO app.EvaluacionMerito(idEvaluacionLegajo,idPresentacionM,cantidadAcreditada,
        aplicaBonificacion,puntajeCalculado,puntajeAsignado,fechaEvaluacion)
    VALUES (evaluacion_id,presentacion_id,1,FALSE,15,15,instante) RETURNING id INTO evaluacion_merito_id;
    INSERT INTO app.ValidacionDocumento(idPresentacionM)
    VALUES (presentacion_id) RETURNING id INTO validacion_id;

    -- El trigger de auditoría debe rechazar cambios sin identidad de sesión.
    PERFORM set_config('legajos.id_usuario','',TRUE);
    PERFORM set_config('legajos.id_sesion','',TRUE);
    BEGIN
        UPDATE app.ValidacionDocumento SET decision=TRUE,fechaHora=instante WHERE id=validacion_id;
        RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='No se rechazó la falta de contexto de auditoría.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    PERFORM set_config('legajos.id_usuario',usuario_id::TEXT,TRUE);
    PERFORM set_config('legajos.id_sesion',sesion_id::TEXT,TRUE);
    UPDATE app.ValidacionDocumento SET decision=TRUE,fechaHora=instante WHERE id=validacion_id;
    IF NOT EXISTS (SELECT 1 FROM app.Auditoria a WHERE a.idUsuario=usuario_id
        AND a.idSesionUsuario=sesion_id AND a.antes->>'decision' IS NULL
        AND a.despues->>'decision'='true') THEN
        RAISE EXCEPTION 'No se generó la auditoría documental esperada.';
    END IF;

    INSERT INTO app.AjustePuntaje(idEvalMerito,puntajeAnterior,puntajeNuevo,justificacion)
    VALUES (evaluacion_merito_id,15,14,'SOLO PRUEBA AJUSTE') RETURNING id INTO ajuste_id;
    IF (SELECT puntajeAsignado FROM app.EvaluacionMerito WHERE id=evaluacion_merito_id) <> 14 THEN
        RAISE EXCEPTION 'El ajuste no actualizó el resultado.';
    END IF;
    BEGIN
        INSERT INTO app.AjustePuntaje(idEvalMerito,puntajeAnterior,puntajeNuevo,justificacion)
        VALUES (evaluacion_merito_id,15,13,'SOLO PRUEBA CONCURRENCIA');
        RAISE EXCEPTION USING ERRCODE='ZX002', MESSAGE='Se aceptó un puntaje anterior incorrecto.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    BEGIN
        DELETE FROM app.AjustePuntaje WHERE id=ajuste_id;
        RAISE EXCEPTION USING ERRCODE='ZX003', MESSAGE='Se permitió eliminar el historial de ajustes.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    BEGIN
        INSERT INTO app.Legajo(idDocente,fechaApertura) VALUES (docente_id,CURRENT_DATE);
        RAISE EXCEPTION 'Se permitió un segundo legajo para el mismo docente.';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO app.TablaCalificaciones(resolucion,fechaEnVigencia,activa,puntajeMinimo)
        VALUES ('SOLO PRUEBA SEGUNDA ACTIVA',DATE '2001-01-01',TRUE,55);
        RAISE EXCEPTION 'Se permitió más de una tabla activa.';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO app.EvaluacionMerito(idEvaluacionLegajo,idPresentacionM,cantidadAcreditada)
        VALUES (evaluacion_id,presentacion_id,-1);
        RAISE EXCEPTION 'Se permitió una cantidad acreditada negativa.';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO app.Rol(id,nombre) VALUES (32000,'SOLO PRUEBA ID EXPLICITO');
        RAISE EXCEPTION 'GENERATED ALWAYS permitió un id explícito.';
    EXCEPTION WHEN generated_always THEN NULL;
    END;
    BEGIN
        UPDATE app.Convocatoria SET fechaApertura=instante+INTERVAL '1 day' WHERE id=convocatoria_id;
        PERFORM app.comprobar_reglas_implementacion();
        RAISE EXCEPTION 'Se permitió postulación anterior a la apertura.';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    PERFORM app.comprobar_reglas_implementacion();
END $$;

-- Ejecuta también los constraint triggers diferidos antes de revertir la prueba.
SET CONSTRAINTS ALL IMMEDIATE;
ROLLBACK;
