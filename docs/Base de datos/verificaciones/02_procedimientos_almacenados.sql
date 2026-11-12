-- PRUEBA, NO MIGRACIÓN. Ejecutar con 00 a 05 instalados en una base aislada.
-- No conserva los datos ficticios. Las secuencias pueden avanzar.
BEGIN;
SET LOCAL search_path TO pg_catalog;
DO $$
DECLARE
    fac SMALLINT; dep SMALLINT; rol SMALLINT; actor INT; sesion BIGINT; docente INT;
    legajo INT; convocatoria INT; postulacion INT; comision INT; asignacion INT;
    evaluacion INT; tabla SMALLINT; clase INT; entrevista INT; informe INT;
    x JSONB; y JSONB; z JSONB; decisiones JSONB; m RECORD; objetivo INT;
    concepto SMALLINT; sub SMALLINT; p INT; suma NUMERIC; instante TIMESTAMPTZ;
    otro_usuario INT; otra_sesion BIGINT; otro_docente INT; auditorias_antes BIGINT;
    registro_nuevo INT; version_nueva SMALLINT; presentacion_nueva INT; puntaje_prueba NUMERIC;
BEGIN
    instante:=date_trunc('second',clock_timestamp());
    SELECT id INTO tabla FROM app.TablaCalificaciones WHERE resolucion='Resolución Nº 218-CU 2015';
    IF tabla IS NULL THEN RAISE EXCEPTION 'Instalar primero el catálogo 04.'; END IF;
    INSERT INTO app.Facultad(codigoFacultad,nombre) VALUES('PRC','PRUEBA PROCEDURES') RETURNING id INTO fac;
    INSERT INTO app.DepartamentoAcademico(idFacultad,nombre) VALUES(fac,'PRUEBA PROCEDURES') RETURNING id INTO dep;
    INSERT INTO app.Rol(nombre,activo) VALUES('PRUEBA PROCEDURES',TRUE) RETURNING id INTO rol;
    INSERT INTO app.Usuario(idRol,nombreUsuario,contrasenaHash,activo,esAdministrador)
    VALUES(rol,'prueba_procedures','NO_ES_CREDENCIAL',TRUE,TRUE) RETURNING id INTO actor;
    INSERT INTO app.SesionUsuario(idUsuario,iniciadaEn) VALUES(actor,instante) RETURNING id INTO sesion;
    INSERT INTO app.Docente(idDepartamento,categoria,dni,nombres,apellidos,correoInstitucional,
        modalidad,fechaNombramiento,fechaAuxiliar)
    VALUES(dep,'AUXILIAR','00000001','PRUEBA','PROCEDURES','prueba-procedures@example.invalid',
        'PRUEBA','2000-01-01','2000-01-01') RETURNING id INTO docente;
    INSERT INTO app.Docente(idDepartamento,categoria,dni,nombres,apellidos,correoInstitucional,modalidad,fechaNombramiento)
    VALUES(dep,'AUXILIAR','00000002','PRUEBA','ATOMICIDAD','prueba-atomicidad@example.invalid','PRUEBA','2000-01-01')
    RETURNING id INTO otro_docente;
    SELECT count(*) INTO auditorias_antes FROM app.Auditoria;
    BEGIN
        CALL app.sp_registrar_legajo_completo(otro_docente,DATE '2000-01-01',
            '[{"descripcion":"FALLA AL FINAL","fechaMerito":"2001-01-01","versiones":[
              {"nombreArchivo":"a.pdf","rutaArchivo":"a.pdf"},
              {"nombreArchivo":"b.pdf","rutaArchivo":""}]}]',actor,sesion,x);
        RAISE EXCEPTION USING ERRCODE='ZX006',MESSAGE='Se aceptó una versión vacía.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    IF EXISTS(SELECT 1 FROM app.Legajo WHERE idDocente=otro_docente)
      OR (SELECT count(*) FROM app.Auditoria)<>auditorias_antes THEN
        RAISE EXCEPTION 'El registro fallido no se revirtió completo.';
    END IF;
    CALL app.sp_registrar_legajo_completo(docente,DATE '2000-01-01',
      '[{"descripcion":"DOCTOR","fechaMerito":"2001-01-01","versiones":[{"nombreArchivo":"a.pdf","rutaArchivo":"prueba/a.pdf"}]},
        {"descripcion":"EVENTO","fechaMerito":"2001-01-01","datosEspecificos":{"evento":{"extranjero":false,"caracter_internacional":true}},"versiones":[{"nombreArchivo":"b.pdf","rutaArchivo":"prueba/b.pdf"}]},
        {"descripcion":"INV1","fechaMerito":"2001-01-01","versiones":[]},
        {"descripcion":"INV2","fechaMerito":"2001-01-01","versiones":[]},
        {"descripcion":"INV3","fechaMerito":"2001-01-01","versiones":[]},
        {"descripcion":"TESIS","fechaMerito":"2001-01-01","versiones":[]},
        {"descripcion":"CARGO","fechaMerito":"2001-01-01","datosEspecificos":{"cargo":{"fecha_inicio":"2001-01-01","fecha_fin":"2002-06-30","meses_acreditados":18}},"versiones":[]},
        {"descripcion":"EN_BASICO","fechaMerito":"2001-01-01","datosEspecificos":{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}},"versiones":[]},
        {"descripcion":"EN_AVANZADO","fechaMerito":"2001-01-01","datosEspecificos":{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}},"versiones":[]},
        {"descripcion":"FR_INTERMEDIO","fechaMerito":"2001-01-01","datosEspecificos":{"idioma":{"codigo":"fr","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}},"versiones":[]},
        {"descripcion":"ENCUESTA","fechaMerito":"2001-01-01","datosEspecificos":{"encuesta":{"resultado":54}},"versiones":[]},
        {"descripcion":"DEPARTAMENTO","fechaMerito":"2001-01-01","datosEspecificos":{"informe_departamental":{"porcentaje_cumplimiento":80}},"versiones":[]}]',actor,sesion,x);
    legajo:=(x->>'idLegajo')::INT;
    -- Completar versiones de las evidencias ficticias creadas sin archivos.
    INSERT INTO app.VersionDocumento(idRegistroMerito,numeroVersion,nombreArchivo,rutaArchivo)
    SELECT rm.id,1,'prueba.pdf','prueba/documento.pdf' FROM app.RegistroMerito rm
    WHERE rm.idLegajo=legajo AND NOT EXISTS(SELECT 1 FROM app.VersionDocumento v WHERE v.idRegistroMerito=rm.id);
    INSERT INTO app.Convocatoria(idFacultad,idTablaCalificacion,tipoProceso,fechaApertura,estado)
    VALUES(fac,tabla,FALSE,instante-INTERVAL '1 day','0') RETURNING id INTO convocatoria;
    INSERT INTO app.Postulacion(idConvocatoria,idLegajo,fechaHora,estado)
    VALUES(convocatoria,legajo,instante,'1') RETURNING id INTO postulacion;
    INSERT INTO app.ComisionEvaluadora(idConvocatoria,idDepartamento)
    VALUES(convocatoria,dep) RETURNING id INTO comision;
    INSERT INTO app.AsignacionComision(idPostulacion,idComision,fecha)
    VALUES(postulacion,comision,CURRENT_DATE) RETURNING id INTO asignacion;
    INSERT INTO app.MiembroComision(idComision,idUsuario,cargo,fechaIncorporacion)
    VALUES(comision,actor,'PRUEBA',CURRENT_DATE);
    INSERT INTO app.EvaluacionLegajo(idComisionAsignada,fechaInicio,estado)
    VALUES(asignacion,instante,'0') RETURNING id INTO evaluacion;
    INSERT INTO app.Usuario(idRol,nombreUsuario,contrasenaHash,activo)
    VALUES(rol,'prueba_ajeno','NO_ES_CREDENCIAL',TRUE) RETURNING id INTO otro_usuario;
    INSERT INTO app.SesionUsuario(idUsuario,iniciadaEn) VALUES(otro_usuario,instante) RETURNING id INTO otra_sesion;
    BEGIN
        CALL app.sp_calcular_puntaje_rubro(evaluacion,1,otro_usuario,otra_sesion,x);
        RAISE EXCEPTION 'Se permitió calificar sin pertenecer a la comisión.';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
        CALL app.sp_obtener_resultados_docente(docente,'EVALUACIONES',otro_usuario,otra_sesion,x);
        RAISE EXCEPTION 'Se permitió consultar resultados ajenos.';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    FOR m IN SELECT * FROM app.RegistroMerito WHERE idLegajo=legajo ORDER BY id LOOP
        concepto:=NULL; sub:=NULL;
        SELECT s.id INTO sub FROM app.SubRubro s JOIN app.Rubro r ON r.id=s.idRubro
        WHERE r.idTablaCalificacion=tabla AND r.numero=CASE
            WHEN m.descripcion='DOCTOR' THEN 1 WHEN m.descripcion='EVENTO' THEN 2
            WHEN m.descripcion LIKE 'INV%' OR m.descripcion='TESIS' THEN 3
            WHEN m.descripcion='CARGO' THEN 6 WHEN left(m.descripcion,3)='EN_' OR m.descripcion='FR_INTERMEDIO' THEN 8
            WHEN m.descripcion='ENCUESTA' THEN 10 ELSE 4 END
          AND s.orden=CASE WHEN m.descripcion='DOCTOR' THEN 3 WHEN m.descripcion='TESIS' THEN 2 ELSE 1 END;
        IF m.descripcion<>'DOCTOR' THEN
            SELECT id INTO concepto FROM app.Item WHERE idSubRubro=sub AND
              CASE m.descripcion WHEN 'EVENTO' THEN descripcion='Panelista o moderador'
                WHEN 'CARGO' THEN descripcion='Rectorado' WHEN 'EN_BASICO' THEN descripcion='Nivel básico'
                WHEN 'EN_AVANZADO' THEN descripcion='Nivel avanzado' WHEN 'FR_INTERMEDIO' THEN descripcion='Nivel intermedio'
                WHEN 'ENCUESTA' THEN descripcion='Encuesta: de 55 a 65 puntos'
                WHEN 'DEPARTAMENTO' THEN descripcion='Asistencia a clases'
                WHEN 'TESIS' THEN descripcion='Tesis o tesina para obtener título profesional'
                ELSE descripcion='Un trabajo de investigación' END;
        END IF;
        INSERT INTO app.PresentacionMerito(idPostulacion,idRegistroMerito,idVersionDoc,idSubRubro,idItem,
            cantidadDeclarada,fechaPresentacion)
        SELECT postulacion,m.id,v.id,CASE WHEN concepto IS NULL THEN sub END,concepto,
            CASE WHEN m.descripcion='TESIS' THEN 2 ELSE 1 END,instante
        FROM app.VersionDocumento v WHERE v.idRegistroMerito=m.id AND v.numeroVersion=1 RETURNING id INTO p;
        INSERT INTO app.ValidacionDocumento(idPresentacionM,decision,fechaHora) VALUES(p,TRUE,instante);
    END LOOP;
    -- Cálculo sin aceptación: hay propuesta pero continúa pendiente.
    SELECT pm.id INTO objetivo FROM app.PresentacionMerito pm JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito
    WHERE pm.idPostulacion=postulacion AND rm.descripcion='EVENTO';
    CALL app.sp_calcular_puntaje_rubro(evaluacion,2,actor,sesion,x,
        jsonb_build_object('meritos',jsonb_build_array(jsonb_build_object('idPresentacion',objetivo,'cantidadAcreditada',1))));
    IF (x->>'pendientes')::INT<>1 OR (x#>>'{propuestas,0,puntajeCalculado}')::NUMERIC<>1.2 THEN
        RAISE EXCEPTION 'Propuesta de evento incorrecta: %',x;
    END IF;
    BEGIN
        CALL app.sp_auditar_operacion(actor,sesion+100000,'PRUEBA_SESION_INVALIDA',NULL,'{}',x);
        RAISE EXCEPTION 'Se aceptó una sesión ajena o inexistente.';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    -- Sin dato de encuesta no se acepta una valoración como si hubiera resultado.
    BEGIN
        UPDATE app.RegistroMerito SET datosEspecíficos='{"encuesta":{}}' WHERE idLegajo=legajo AND descripcion='ENCUESTA';
        SELECT pm.id INTO p FROM app.PresentacionMerito pm JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito
        WHERE pm.idPostulacion=postulacion AND rm.descripcion='ENCUESTA';
        CALL app.sp_calcular_puntaje_rubro(evaluacion,10,actor,sesion,x,
            jsonb_build_object('meritos',jsonb_build_array(jsonb_build_object('idPresentacion',p,
                'cantidadAcreditada',1,'aceptar',TRUE,'puntajeAsignado',2,'justificacion','No hay resultado'))));
        RAISE EXCEPTION USING ERRCODE='ZX003',MESSAGE='Se aceptó encuesta sin resultado.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    BEGIN
        CALL app.sp_calcular_puntaje_rubro(evaluacion,2,actor,sesion,x,
            jsonb_build_object('meritos',jsonb_build_array(jsonb_build_object('idPresentacion',objetivo),
                jsonb_build_object('idPresentacion',objetivo))));
        RAISE EXCEPTION USING ERRCODE='ZX004',MESSAGE='Se aceptaron decisiones duplicadas.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    -- Aceptar todos los rubros documentales con sus cantidades acreditadas.
    FOR m IN SELECT numero FROM app.Rubro WHERE idTablaCalificacion=tabla AND numero<>5 ORDER BY numero LOOP
        SELECT jsonb_build_object('meritos',COALESCE(jsonb_agg(jsonb_build_object('idPresentacion',pm.id,
            'cantidadAcreditada',pm.cantidadDeclarada,'aceptar',TRUE)||CASE WHEN m.numero=4 THEN
                '{"puntajeAsignado":0.8,"justificacion":"valoración de comisión al 80%"}'::JSONB ELSE '{}'::JSONB END),'[]'))
        INTO decisiones FROM app.PresentacionMerito pm LEFT JOIN app.Item i ON i.id=pm.idItem
        JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
        JOIN app.Rubro r ON r.id=s.idRubro WHERE pm.idPostulacion=postulacion AND r.numero=m.numero;
        -- Los idiomas inferiores se rechazan automáticamente; no pedir aceptarlos.
        IF m.numero=8 THEN
            decisiones:=jsonb_build_object('meritos',(SELECT jsonb_agg(a) FROM jsonb_array_elements(decisiones->'meritos') a
              WHERE (a->>'idPresentacion')::INT NOT IN (SELECT pm.id FROM app.PresentacionMerito pm
              JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito WHERE pm.idPostulacion=postulacion AND rm.descripcion='EN_BASICO')));
            -- Su cantidad también puede informarse antes de decidir qué certificado conservar.
        END IF;
        CALL app.sp_calcular_puntaje_rubro(evaluacion,m.numero,actor,sesion,x,decisiones);
    END LOOP;
    -- Casos nuevos aislados en subtransacciones para conservar el total de la prueba.
    BEGIN
        UPDATE app.RegistroMerito SET datosEspecíficos='{"encuesta":{"resultado":65.5}}'
        WHERE idLegajo=legajo AND descripcion='ENCUESTA';
        SELECT em.id INTO p FROM app.EvaluacionMerito em JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM
        JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito WHERE em.idEvaluacionLegajo=evaluacion AND rm.descripcion='ENCUESTA';
        SELECT puntos INTO puntaje_prueba FROM app.propuesta_merito(p);
        IF puntaje_prueba IS DISTINCT FROM 2 THEN RAISE EXCEPTION '65.5 debe otorgar 2 puntos.'; END IF;
        UPDATE app.Item SET puntajePorUnidad=2.3,limiteAplicable=2.3 WHERE id=(
            SELECT pm.idItem FROM app.EvaluacionMerito em JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM
            WHERE em.id=p);
        SELECT puntos INTO puntaje_prueba FROM app.propuesta_merito(p);
        IF puntaje_prueba IS DISTINCT FROM 2.3 THEN RAISE EXCEPTION 'No se leyó la tasa modificada del catálogo.'; END IF;
        RAISE EXCEPTION USING ERRCODE='ZX101',MESSAGE='Revertir caso decimal comprobado.';
    EXCEPTION WHEN SQLSTATE 'ZX101' THEN NULL;
    END;
    FOR m IN SELECT * FROM app.RegistroMerito WHERE idLegajo=legajo AND descripcion IN ('CARGO','EN_AVANZADO') LOOP
        BEGIN
            INSERT INTO app.RegistroMerito(idLegajo,descripcion,fechaMerito,datosEspecíficos)
            VALUES(legajo,'CASO OBSERVACION',m.fechaMerito,m.datosEspecíficos) RETURNING id INTO registro_nuevo;
            INSERT INTO app.VersionDocumento(idRegistroMerito,numeroVersion,nombreArchivo,rutaArchivo)
            VALUES(registro_nuevo,1,'observacion.pdf','prueba/observacion.pdf') RETURNING id INTO version_nueva;
            INSERT INTO app.PresentacionMerito(idPostulacion,idRegistroMerito,idVersionDoc,idItem,cantidadDeclarada,fechaPresentacion)
            SELECT postulacion,registro_nuevo,version_nueva,pm.idItem,1,instante FROM app.PresentacionMerito pm
            WHERE pm.idPostulacion=postulacion AND pm.idRegistroMerito=m.id RETURNING id INTO presentacion_nueva;
            INSERT INTO app.ValidacionDocumento(idPresentacionM,decision,fechaHora) VALUES(presentacion_nueva,TRUE,instante);
            IF (SELECT estado FROM app.PresentacionMerito WHERE id=presentacion_nueva) IS DISTINCT FROM '1'
              OR (SELECT estado FROM app.PresentacionMerito WHERE idPostulacion=postulacion AND idRegistroMerito=m.id) IS DISTINCT FROM '1'
              OR NOT EXISTS(SELECT 1 FROM app.ObservacionDocumental o JOIN app.ValidacionDocumento vd ON vd.id=o.idValidacion
                WHERE vd.idPresentacionM=presentacion_nueva AND NOT o.estado) THEN
                RAISE EXCEPTION 'El conflicto no generó observación para ambos documentos: %',m.descripcion;
            END IF;
            RAISE EXCEPTION USING ERRCODE='ZX102',MESSAGE='Revertir caso de observación comprobado.';
        EXCEPTION WHEN SQLSTATE 'ZX102' THEN NULL;
        END;
    END LOOP;
    BEGIN
        SELECT em.id INTO p FROM app.EvaluacionMerito em JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM
        JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito WHERE em.idEvaluacionLegajo=evaluacion AND rm.descripcion='TESIS';
        UPDATE app.Item SET puntajePorUnidad=1.5 WHERE id=(
            SELECT pm.idItem FROM app.EvaluacionMerito em JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM WHERE em.id=p);
        SELECT puntos INTO puntaje_prueba FROM app.propuesta_merito(p);
        IF puntaje_prueba IS DISTINCT FROM 3 THEN RAISE EXCEPTION 'Tesis no leyó la tasa del Item: %',puntaje_prueba; END IF;
        RAISE EXCEPTION USING ERRCODE='ZX103',MESSAGE='Revertir tasa de tesis comprobada.';
    EXCEPTION WHEN SQLSTATE 'ZX103' THEN NULL;
    END;
    x:=app.resultado_rubro(evaluacion,3);
    IF (x->>'puntaje')::NUMERIC<>10 THEN RAISE EXCEPTION 'Investigación/tesis debe limitarse a 10: %',x; END IF;
    x:=app.resultado_rubro(evaluacion,6);
    IF (x->>'puntaje')::NUMERIC<>1.5 THEN RAISE EXCEPTION '18 meses de rectorado debe dar 1.5: %',x; END IF;
    x:=app.resultado_rubro(evaluacion,8);
    IF (x->>'puntaje')::NUMERIC<>5 THEN RAISE EXCEPTION 'Idiomas deben dar 3+2=5: %',x; END IF;
    -- Editar el puntaje aceptado crea un ajuste, conservando la propuesta 1.2.
    CALL app.sp_calcular_puntaje_rubro(evaluacion,2,actor,sesion,x,
        jsonb_build_object('meritos',jsonb_build_array(jsonb_build_object('idPresentacion',objetivo,
            'aceptar',TRUE,'puntajeAsignado',1,'justificacion','PRUEBA AJUSTE'))));
    IF NOT EXISTS(SELECT 1 FROM app.AjustePuntaje a JOIN app.EvaluacionMerito em ON em.id=a.idEvalMerito
        WHERE em.idPresentacionM=objetivo AND a.puntajeAnterior=1.2 AND a.puntajeNuevo=1) THEN
        RAISE EXCEPTION 'No se registró el ajuste esperado.';
    END IF;
    BEGIN
        CALL app.sp_cerrar_evaluacion_con_acta(evaluacion,1,'PRUEBA','{}',actor,sesion,x);
        RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='Se permitió cerrar sin pruebas.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    INSERT INTO app.EvaluacionPrueba(idEvaluacionLegajo,denominacion) VALUES(evaluacion,'CLASE MAGISTRAL') RETURNING id INTO clase;
    INSERT INTO app.EvaluacionPrueba(idEvaluacionLegajo,denominacion) VALUES(evaluacion,'ENTREVISTA PERSONAL') RETURNING id INTO entrevista;
    SELECT jsonb_build_object('pruebas',jsonb_agg(jsonb_build_object('idPrueba',clase,'idItem',i.id,'puntaje',i.limiteAplicable)))
    INTO decisiones FROM app.Item i JOIN app.SubRubro s ON s.id=i.idSubRubro JOIN app.Rubro r ON r.id=s.idRubro
    WHERE r.idTablaCalificacion=tabla AND r.numero=5 AND s.orden=1;
    SELECT s.id INTO sub FROM app.SubRubro s JOIN app.Rubro r ON r.id=s.idRubro
    WHERE r.idTablaCalificacion=tabla AND r.numero=5 AND s.orden=2;
    decisiones:=jsonb_set(decisiones,'{pruebas}',(decisiones->'pruebas')||
        jsonb_build_array(jsonb_build_object('idPrueba',entrevista,'idSubRubro',sub,'puntaje',2)));
    CALL app.sp_calcular_puntaje_rubro(evaluacion,5,actor,sesion,x,decisiones);
    IF (x->>'puntaje')::NUMERIC<>10 OR (x->>'pendientes')::INT<>0 THEN RAISE EXCEPTION 'Pruebas incorrectas: %',x; END IF;
    BEGIN
        CALL app.sp_calcular_puntaje_rubro(evaluacion,5,actor,sesion,x,
            jsonb_build_object('pruebas',jsonb_build_array(jsonb_build_object('idPrueba',entrevista,
                'idSubRubro',sub,'puntaje',3,'justificacion','Excede máximo'))));
        RAISE EXCEPTION USING ERRCODE='ZX005',MESSAGE='Se aceptó entrevista superior a 2.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    CALL app.sp_recalcular_total_evaluacion(evaluacion,actor,sesion,x);
    suma:=53.3; -- 25 + 1 + 10 + 0.8 + 10 + 1.5 + 5.
    IF (x->>'puntajeTotal')::NUMERIC<>suma OR (x->>'pendientes')::INT<>0 OR (x->>'cumpleMinimo')::BOOLEAN THEN
        RAISE EXCEPTION 'Total incorrecto: %',x;
    END IF;
    CALL app.sp_cerrar_evaluacion_con_acta(evaluacion,1,'PRUEBA DE RECOMENDACION','{}',actor,sesion,x,FALSE);
    informe:=(x->>'idInforme')::INT;
    CALL app.sp_obtener_resultados_docente(docente,'EVALUACIONES',actor,sesion,x);
    IF jsonb_array_length(x)<>1 THEN RAISE EXCEPTION 'Falta evaluación en consulta.'; END IF;
    CALL app.sp_obtener_resultados_docente(docente,'INFORMES_PUBLICADOS',actor,sesion,x);
    IF jsonb_array_length(x)<>0 THEN RAISE EXCEPTION 'Se expuso informe no publicado.'; END IF;
    UPDATE app.InformeEvaluacion SET estadoPublicacion=TRUE,fechaPublicacion=fechaEmision WHERE id=informe;
    CALL app.sp_obtener_resultados_docente(docente,'INFORMES_PUBLICADOS',actor,sesion,x);
    IF jsonb_array_length(x)<>1 OR x#>'{0,desglose}' IS NULL THEN RAISE EXCEPTION 'Falta desglose histórico publicado.'; END IF;
    BEGIN
        CALL app.sp_calcular_puntaje_rubro(evaluacion,2,actor,sesion,x);
        RAISE EXCEPTION USING ERRCODE='ZX002',MESSAGE='Se permitió modificar la evaluación concluida.';
    EXCEPTION WHEN raise_exception THEN NULL;
    END;
    RAISE NOTICE 'Seis procedimientos: registro, propuestas, aceptación, ajuste, meses, idiomas, investigación, pruebas, cierre y consultas correctos.';
END $$;
SET CONSTRAINTS ALL IMMEDIATE;
ROLLBACK;
