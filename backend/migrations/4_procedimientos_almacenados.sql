-- 1. sp_calcular_puntaje_rubro
-- 2. sp_recalcular_total_evaluacion
-- 3. sp_registrar_legajo_completo
-- 4. sp_cerrar_evaluacion_con_acta
-- 5. sp_auditar_operacion
-- 6. sp_obtener_resultados_docente
-- 7. sp_registrar_legajo_completo
-- Requiere 00, 01, 02, 03 y 04. SQL puro, sin transacciones propias.
-- Todos los CALL devuelven una fila con su parámetro INOUT p_resultado JSONB.
-- Sin nuevas tablas ni columnas. Funciones auxiliares internas al final lógico
-- de la API: se declaran primero porque los procedimientos las utilizan.
-- El servidor debe proporcionar usuario/sesión autenticados, no confiar en IDs
-- enviados por el cliente. Los permisos de conexión/roles SQL se definen aparte.
-- INOUT no significa resultado persistente: se puede pasar NULL en cada CALL.

CREATE FUNCTION app.exigir_sesion(p_usuario INT, p_sesion BIGINT) RETURNS void
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
BEGIN
    PERFORM 1 FROM app.SesionUsuario s JOIN app.Usuario u ON u.id=s.idUsuario
    WHERE s.id=p_sesion AND s.idUsuario=p_usuario AND u.activo
      AND s.cerradaEn IS NULL AND s.iniciadaEn<=clock_timestamp()
    FOR SHARE OF s,u;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Se requiere una sesión abierta del usuario activo indicado.' USING ERRCODE='42501';
    END IF;
END $$;

CREATE FUNCTION app.exigir_comision(p_evaluacion INT, p_usuario INT, p_sesion BIGINT)
RETURNS void LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE e RECORD;
BEGIN
    -- Mismo orden que los triggers de 03 para no invertir los bloqueos.
    UPDATE app.ControlReglasImplementacion SET marca=NOT marca WHERE id;
    PERFORM app.exigir_sesion(p_usuario,p_sesion);
    SELECT el.*,ac.idComision INTO e FROM app.EvaluacionLegajo el
    JOIN app.AsignacionComision ac ON ac.id=el.idComisionAsignada
    WHERE el.id=p_evaluacion FOR UPDATE OF el;
    IF NOT FOUND THEN RAISE EXCEPTION 'Evaluación % inexistente.',p_evaluacion; END IF;
    IF e.fechaConclusion IS NOT NULL THEN
        RAISE EXCEPTION 'La evaluación % ya está concluida; no se modifica su resultado histórico.',p_evaluacion;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM app.MiembroComision mc
        WHERE mc.idComision=e.idComision AND mc.idUsuario=p_usuario
          AND mc.fechaIncorporacion<=CURRENT_DATE
          AND (mc.fechaTermino IS NULL OR mc.fechaTermino>CURRENT_DATE)) THEN
        RAISE EXCEPTION 'El usuario no es miembro vigente de la comisión asignada.' USING ERRCODE='42501';
    END IF;
    PERFORM set_config('legajos.id_usuario',p_usuario::TEXT,TRUE);
    PERFORM set_config('legajos.id_sesion',p_sesion::TEXT,TRUE);
END $$;

-- Devuelve propuesta/motivo, sin aceptar automáticamente la calificación.
-- Lee el JSON anidado descrito en Propuesta_datos_especificos.md.
-- Ampliación del dato cargo: cargo.meses_acreditados (entero >=0).
-- Investigación: cada cantidad acreditada representa trabajos distintos. La
-- propuesta expresa el tramo GLOBAL del subrubro; FALSE evita sumarlo por documento.
CREATE FUNCTION app.propuesta_merito(p_merito INT)
RETURNS TABLE(puntos NUMERIC, bono BOOLEAN, motivo TEXT)
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE m RECORD; d JSONB; q NUMERIC; valor NUMERIC; inicio DATE; trabajos NUMERIC;
    extranjero BOOLEAN; internacional BOOLEAN; n INT;
BEGIN
    SELECT em.*,pm.estado AS estado_presentacion,pm.idRegistroMerito,pm.idItem,
        rm.fechaMerito,rm.datosEspecíficos::JSONB AS datos,vd.decision,
        i.descripcion AS concepto,i.unidad,i.puntajePorUnidad AS tasa,
        i.limiteAplicable AS limite,i.bonificacionPorUnidad AS extra,
        s.id AS sub_id,s.orden,s.puntajeMaximo AS max_sub,r.numero,
        r.idTablaCalificacion AS tabla_merito,c.idTablaCalificacion AS tabla_proceso,
        CASE doc.categoria WHEN 'AUXILIAR' THEN doc.fechaAuxiliar
          WHEN 'ASOCIADO' THEN doc.fechaAsociado ELSE doc.fechaPrincipal END AS inicio_categoria
    INTO m FROM app.EvaluacionMerito em
    JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM
    JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito
    LEFT JOIN app.ValidacionDocumento vd ON vd.idPresentacionM=pm.id
    LEFT JOIN app.Item i ON i.id=pm.idItem
    JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
    JOIN app.Rubro r ON r.id=s.idRubro
    JOIN app.EvaluacionLegajo el ON el.id=em.idEvaluacionLegajo
    JOIN app.AsignacionComision ac ON ac.id=el.idComisionAsignada
    JOIN app.Postulacion p ON p.id=ac.idPostulacion AND p.id=pm.idPostulacion
    JOIN app.Convocatoria c ON c.id=p.idConvocatoria
    JOIN app.Legajo l ON l.id=p.idLegajo AND l.id=rm.idLegajo
    JOIN app.Docente doc ON doc.id=l.idDocente WHERE em.id=p_merito;
    IF NOT FOUND THEN RAISE EXCEPTION 'Mérito inexistente o ajeno a la evaluación/legajo.'; END IF;
    puntos:=NULL; bono:=FALSE; motivo:=NULL;
    IF m.tabla_merito<>m.tabla_proceso THEN RAISE EXCEPTION 'El concepto no pertenece al catálogo de la convocatoria.'; END IF;
    IF m.estado_presentacion='2' THEN puntos:=0; RETURN NEXT; RETURN; END IF;
    IF m.estado_presentacion<>'0' OR m.decision IS DISTINCT FROM TRUE THEN
        motivo:='Falta validación documental favorable.'; RETURN NEXT; RETURN;
    END IF;
    q:=m.cantidadAcreditada; d:=COALESCE(m.datos,'{}'); inicio:=m.inicio_categoria;
    IF q IS NULL THEN motivo:='Falta cantidad acreditada.'; RETURN NEXT; RETURN; END IF;
    IF q=0 THEN puntos:=0; RETURN NEXT; RETURN; END IF;
    IF m.numero IN (2,3,6) THEN
        IF inicio IS NULL THEN motivo:='Falta fecha de adquisición de categoría.'; RETURN NEXT; RETURN; END IF;
        IF m.fechaMerito<inicio OR (m.numero=2 AND m.orden=2 AND m.fechaMerito=inicio) THEN
            puntos:=0; motivo:='Mérito fuera del período de categoría aplicable.'; RETURN NEXT; RETURN;
        END IF;
    END IF;
    IF m.numero=1 AND m.idItem IS NULL THEN
        puntos:=m.max_sub;
    ELSIF m.numero=2 THEN
        IF m.idItem IS NULL THEN motivo:='Seleccionar el ítem de capacitación o evento.'; RETURN NEXT; RETURN; END IF;
        IF m.orden=1 THEN
            extranjero:=(d#>>'{evento,extranjero}')::BOOLEAN;
            internacional:=(d#>>'{evento,caracter_internacional}')::BOOLEAN;
            IF extranjero IS NULL OR internacional IS NULL THEN
                motivo:='Completar evento.extranjero y evento.caracter_internacional.'; RETURN NEXT; RETURN;
            END IF;
            bono:=extranjero OR internacional;
        ELSE
            extranjero:=(d#>>'{capacitacion,extranjero}')::BOOLEAN;
            IF extranjero IS NULL THEN motivo:='Completar capacitacion.extranjero.'; RETURN NEXT; RETURN; END IF;
            IF extranjero THEN
                IF (d#>>'{capacitacion,implica_calificacion}') IS NULL
                  OR (d#>>'{capacitacion,institucion_publica}') IS NULL
                  OR (d#>>'{capacitacion,universidad_acreditada}') IS NULL THEN
                    motivo:='Completar las condiciones institucionales de la bonificación.'; RETURN NEXT; RETURN;
                END IF;
                bono:=(d#>>'{capacitacion,implica_calificacion}')::BOOLEAN AND
                    ((d#>>'{capacitacion,institucion_publica}')::BOOLEAN OR
                     (d#>>'{capacitacion,universidad_acreditada}')::BOOLEAN);
            END IF;
        END IF;
        puntos:=q*(m.tasa+CASE WHEN bono THEN COALESCE(m.extra,0) ELSE 0 END);
    ELSIF m.numero=3 AND m.orden=1 THEN
        IF m.idItem IS NULL THEN motivo:='Seleccionar el ítem de investigación.'; RETURN NEXT; RETURN; END IF;
        SELECT COALESCE(sum(em.cantidadAcreditada),0) INTO trabajos
        FROM app.EvaluacionMerito em JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM
        JOIN app.Item i ON i.id=pm.idItem
        JOIN app.ValidacionDocumento vd ON vd.idPresentacionM=pm.id AND vd.decision
        WHERE em.idEvaluacionLegajo=m.idEvaluacionLegajo AND i.idSubRubro=m.sub_id AND pm.estado='0';
        -- Los tramos consecutivos 1/2/3 del subrubro son excluyentes.
        -- Leer sus puntajes del catálogo, sin repetir 3.5/7/10 en el código.
        IF trabajos=0 THEN puntos:=0;
        ELSE
            SELECT t.puntajePorUnidad INTO puntos FROM (
                SELECT i.puntajePorUnidad,row_number() OVER (ORDER BY i.puntajePorUnidad,i.id) AS tramo,
                    count(*) OVER () AS tramos FROM app.Item i WHERE i.idSubRubro=m.sub_id
            ) t WHERE t.tramo=least(trabajos,t.tramos);
            IF NOT FOUND THEN RAISE EXCEPTION 'Faltan ítems para los tramos de investigación.'; END IF;
        END IF;
    ELSIF m.numero=3 AND m.orden=2 THEN
        IF m.idItem IS NULL THEN motivo:='Seleccionar el ítem de tesis o tesina.';
        ELSE puntos:=q*m.tasa; END IF;
    ELSIF m.numero=4 THEN
        valor:=(d#>>'{informe_departamental,porcentaje_cumplimiento}')::NUMERIC;
        IF valor IS NULL THEN motivo:='Falta porcentaje de cumplimiento.';
        ELSIF valor<0 OR valor>100 THEN RAISE EXCEPTION 'Porcentaje fuera de 0 a 100.';
        ELSIF valor=100 THEN puntos:=COALESCE(m.limite,m.max_sub);
        ELSE motivo:='La comisión debe asignar el puntaje según el porcentaje informado.'; END IF;
    ELSIF m.numero=5 THEN motivo:='La clase y entrevista se califican en PruebaEvaluacionDetalle.';
    ELSIF m.numero=6 AND m.orden=1 THEN
        valor:=(d#>>'{cargo,meses_acreditados}')::NUMERIC;
        IF (d#>>'{cargo,fecha_inicio}') IS NULL OR (d#>>'{cargo,fecha_fin}') IS NULL THEN
            motivo:='Faltan fechas del período del cargo para comprobar superposiciones.';
        ELSIF (d#>>'{cargo,fecha_fin}')::DATE<(d#>>'{cargo,fecha_inicio}')::DATE THEN
            RAISE EXCEPTION 'El fin del cargo no puede preceder su inicio.';
        ELSIF valor IS NULL THEN motivo:='Falta cargo.meses_acreditados.';
        ELSIF valor<0 OR valor<>trunc(valor) THEN RAISE EXCEPTION 'Los meses acreditados deben ser enteros no negativos.';
        ELSIF q<>1 THEN RAISE EXCEPTION 'Registrar cada cargo por separado, con cantidad acreditada 1.';
        ELSE puntos:=(valor/12)*m.tasa; END IF;
    ELSIF m.numero=8 THEN
        IF NULLIF(btrim(d#>>'{idioma,codigo}'),'') IS NULL THEN motivo:='Falta código de idioma.';
        ELSIF (d#>>'{idioma,es_materno}') IS NULL THEN motivo:='Indicar si es idioma materno.';
        ELSIF (d#>>'{idioma,es_materno}')::BOOLEAN THEN puntos:=0;
        ELSIF (d#>>'{idioma,certificado_instituto_unp}') IS NULL
          OR (d#>>'{idioma,certificado_instituto_acreditado}') IS NULL THEN motivo:='Completar certificación del idioma.';
        ELSIF NOT ((d#>>'{idioma,certificado_instituto_unp}')::BOOLEAN OR
            (d#>>'{idioma,certificado_instituto_acreditado}')::BOOLEAN) THEN puntos:=0;
        ELSIF q<>1 THEN RAISE EXCEPTION 'Un idioma por registro: cantidad acreditada 1.';
        ELSE puntos:=m.tasa; END IF;
    ELSIF m.numero=9 AND m.orden=1 AND m.idItem IS NULL THEN
        IF (d#>>'{consejeria,porcentaje_cumplimiento}') IS NULL
          OR (d#>>'{consejeria,constancia_jefe_departamento}') IS NULL THEN motivo:='Completar cumplimiento y constancia de consejería.';
        ELSE puntos:=CASE WHEN (d#>>'{consejeria,porcentaje_cumplimiento}')::NUMERIC=100
            AND (d#>>'{consejeria,constancia_jefe_departamento}')::BOOLEAN THEN m.max_sub ELSE 0 END; END IF;
    ELSIF m.numero=10 THEN
        valor:=(d#>>'{encuesta,resultado}')::NUMERIC;
        IF valor IS NULL THEN motivo:='Falta resultado de encuesta.';
        ELSIF valor<0 OR valor>100 THEN RAISE EXCEPTION 'Encuesta fuera de 0 a 100.';
        ELSIF valor<55 THEN puntos:=0;
        ELSE
            -- El ítem se selecciona al presentar el mérito y se verifica al
            -- validar el documento. La tasa y el límite provienen del catálogo,
            -- no se repiten aquí los puntajes 2/4/6/8.
            IF m.idItem IS NULL THEN
                motivo:='Seleccionar el ítem de encuesta correspondiente al resultado ingresado.';
            ELSE puntos:=m.tasa; END IF;
        END IF;
    ELSIF m.idItem IS NOT NULL AND m.unidad='0' THEN
        -- Requisitos documentales de módulos y tesis: deben verificarse antes
        -- de la validación favorable, no se inspeccionan los archivos desde SQL.
        puntos:=q*m.tasa;
    ELSE motivo:='El concepto requiere valoración expresa de la comisión.';
    END IF;
    IF puntos IS NOT NULL THEN puntos:=trunc(least(puntos,COALESCE(m.limite,m.max_sub)),3); END IF;
    RETURN NEXT;
END $$;

-- Desglose de resultados aceptados. Los faltantes no se transforman en notas 0.
CREATE FUNCTION app.resultado_rubro(p_evaluacion INT,p_numero INT) RETURNS JSONB
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE tabla SMALLINT; rubro RECORD; salida JSONB; total NUMERIC; pendientes INT;
    cantidad INT; pruebas INT;
BEGIN
    SELECT c.idTablaCalificacion INTO tabla FROM app.EvaluacionLegajo e
    JOIN app.AsignacionComision ac ON ac.id=e.idComisionAsignada
    JOIN app.Postulacion p ON p.id=ac.idPostulacion JOIN app.Convocatoria c ON c.id=p.idConvocatoria
    WHERE e.id=p_evaluacion;
    IF NOT FOUND THEN RAISE EXCEPTION 'Evaluación inexistente.'; END IF;
    SELECT * INTO rubro FROM app.Rubro WHERE idTablaCalificacion=tabla AND numero=p_numero;
    IF NOT FOUND THEN RAISE EXCEPTION 'Rubro % no pertenece a la tabla de la convocatoria.',p_numero; END IF;
    SELECT count(*),count(*) FILTER (WHERE pm.estado<>'2' AND
        (pm.estado<>'0' OR vd.decision IS DISTINCT FROM TRUE OR em.fechaEvaluacion IS NULL
         OR em.puntajeAsignado IS NULL OR em.puntajeCalculado IS NULL))
    INTO cantidad,pendientes FROM app.PresentacionMerito pm
    LEFT JOIN app.Item i ON i.id=pm.idItem
    JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
    JOIN app.AsignacionComision ac ON ac.idPostulacion=pm.idPostulacion
    JOIN app.EvaluacionLegajo e ON e.idComisionAsignada=ac.id AND e.id=p_evaluacion
    LEFT JOIN app.EvaluacionMerito em ON em.idPresentacionM=pm.id AND em.idEvaluacionLegajo=e.id
    LEFT JOIN app.ValidacionDocumento vd ON vd.idPresentacionM=pm.id WHERE s.idRubro=rubro.id;

    WITH entradas AS (
        SELECT s.id AS sub_id,pm.idItem AS item_id,em.puntajeAsignado AS puntos,
            CASE WHEN p_numero=8 THEN lower(btrim(rm.datosEspecíficos#>>'{idioma,codigo}')) ELSE '' END AS idioma
        FROM app.EvaluacionMerito em JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM
        JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito
        JOIN app.ValidacionDocumento vd ON vd.idPresentacionM=pm.id AND vd.decision
        LEFT JOIN app.Item i ON i.id=pm.idItem
        JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
        WHERE em.idEvaluacionLegajo=p_evaluacion AND s.idRubro=rubro.id
          AND pm.estado='0' AND em.fechaEvaluacion IS NOT NULL
        UNION ALL
        SELECT s.id,d.idItem,d.puntaje,'' FROM app.PruebaEvaluacionDetalle d
        JOIN app.EvaluacionPrueba ep ON ep.id=d.idPruebaEvaluacion
        LEFT JOIN app.Item i ON i.id=d.idItem
        JOIN app.SubRubro s ON s.id=COALESCE(d.idSubRubro,i.idSubRubro)
        WHERE ep.idEvaluacionLegajo=p_evaluacion AND s.idRubro=rubro.id
          AND ep.fechaEvaluacion IS NOT NULL AND d.fechaRegistro IS NOT NULL
    ), conceptos AS (
        SELECT sub_id,item_id,idioma,
            least(CASE WHEN p_numero=8 OR (p_numero=3 AND max(s.orden)=1)
                THEN max(puntos) ELSE sum(puntos) END,
                COALESCE(max(i.limiteAplicable),sum(puntos))) AS puntos
        FROM entradas a LEFT JOIN app.Item i ON i.id=a.item_id
        JOIN app.SubRubro s ON s.id=a.sub_id GROUP BY sub_id,item_id,idioma
    ), idiomas AS (
        -- Cada concepto ya está limitado por Item.limiteAplicable.
        SELECT sub_id,max(puntos) AS puntos FROM conceptos WHERE p_numero=8 GROUP BY sub_id,idioma
        UNION ALL SELECT sub_id,puntos FROM conceptos WHERE p_numero<>8
    ), subtotales AS (
        SELECT s.id,s.orden,s.descripcion,least(s.puntajeMaximo,
          COALESCE(CASE WHEN s.modoAcumulacion THEN sum(a.puntos) ELSE max(a.puntos) END,0)) AS puntos
        FROM app.SubRubro s LEFT JOIN idiomas a ON a.sub_id=s.id
        WHERE s.idRubro=rubro.id GROUP BY s.id
    ) SELECT least(rubro.puntajeMaximo,COALESCE(CASE WHEN rubro.modoAcumulacion
        THEN sum(puntos) ELSE max(puntos) END,0)),
        COALESCE(jsonb_agg(jsonb_build_object('idSubRubro',id,'orden',orden,
            'descripcion',descripcion,'puntaje',puntos) ORDER BY orden),'[]')
    INTO total,salida FROM subtotales;
    pruebas:=0;
    IF p_numero=5 THEN
        SELECT count(*),count(*) FILTER (WHERE ep.fechaEvaluacion IS NULL OR ep.puntajeTotal IS NULL)
        INTO pruebas,pendientes FROM app.EvaluacionPrueba ep WHERE ep.idEvaluacionLegajo=p_evaluacion;
        -- Ambas pruebas son obligatorias en el proceso, aunque no haya méritos documentales.
        pendientes:=pendientes+greatest((SELECT count(*)::INT FROM app.SubRubro
            WHERE idRubro=rubro.id)-pruebas,0);
    END IF;
    RETURN jsonb_build_object('numero',p_numero,'denominacion',rubro.denominacion,
        'puntaje',trunc(total,3),'maximo',rubro.puntajeMaximo,'pendientes',pendientes,
        'estado',CASE WHEN pendientes>0 THEN 'PENDIENTE' WHEN cantidad=0 AND pruebas=0
          THEN 'SIN MERITOS' ELSE 'CALIFICADO' END,'subrubros',salida);
END $$;

-- 5. sp_auditar_operacion: una operación se revierte junto con su auditoría.
CREATE PROCEDURE app.sp_auditar_operacion(
    p_usuario INT,p_sesion BIGINT,p_accion TEXT,p_antes JSONB,p_despues JSONB,
    INOUT p_resultado JSONB DEFAULT NULL,p_version INT DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE nuevo BIGINT;
BEGIN
    UPDATE app.ControlReglasImplementacion SET marca=NOT marca WHERE id;
    PERFORM app.exigir_sesion(p_usuario,p_sesion);
    IF NULLIF(btrim(p_accion),'') IS NULL THEN RAISE EXCEPTION 'La acción no puede estar vacía.'; END IF;
    INSERT INTO app.Auditoria(idUsuario,idSesionUsuario,idVersionDoc,accion,fechaHora,antes,despues)
    VALUES(p_usuario,p_sesion,p_version,p_accion,date_trunc('milliseconds',clock_timestamp()),p_antes,p_despues)
    RETURNING id INTO nuevo;
    p_resultado:=jsonb_build_object('idAuditoria',nuevo);
END $$;

-- Envía una presentación a observación sin convertirla en un rechazo definitivo.
-- ObservacionDocumental ya existe en el modelo; se conserva su relación UNIQUE.
CREATE FUNCTION app.observar_presentacion(p_presentacion INT,p_motivo TEXT,p_usuario INT,p_sesion BIGINT)
RETURNS void LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE validacion_id INT; antes JSONB; despues JSONB; salida JSONB;
BEGIN
    SELECT id INTO validacion_id FROM app.ValidacionDocumento WHERE idPresentacionM=p_presentacion;
    IF NOT FOUND THEN RAISE EXCEPTION 'La observación requiere una validación documental registrada.'; END IF;
    IF EXISTS(SELECT 1 FROM app.PresentacionMerito p JOIN app.ObservacionDocumental o ON o.idValidacion=validacion_id
        WHERE p.id=p_presentacion AND p.estado='1' AND NOT o.estado AND position(p_motivo IN o.justificacion)>0) THEN
        RETURN;
    END IF;
    SELECT to_jsonb(p) INTO antes FROM app.PresentacionMerito p WHERE id=p_presentacion;
    UPDATE app.PresentacionMerito SET estado='1' WHERE id=p_presentacion;
    INSERT INTO app.ObservacionDocumental(idValidacion,justificacion)
    VALUES(validacion_id,p_motivo) ON CONFLICT(idValidacion) DO UPDATE SET
        justificacion=CASE WHEN position(EXCLUDED.justificacion IN app.ObservacionDocumental.justificacion)>0
          THEN app.ObservacionDocumental.justificacion
          ELSE app.ObservacionDocumental.justificacion||E'\n'||EXCLUDED.justificacion END,estado=FALSE;
    SELECT to_jsonb(p)||jsonb_build_object('observacion',p_motivo) INTO despues FROM app.PresentacionMerito p WHERE id=p_presentacion;
    CALL app.sp_auditar_operacion(p_usuario,p_sesion,'OBSERVAR_PRESENTACION',antes,despues,salida);
END $$;

-- 1. sp_calcular_puntaje_rubro.
-- p_decisiones opcional:
-- {"meritos":[{"idPresentacion":1,"cantidadAcreditada":1,"aceptar":true,
--              "puntajeAsignado":0.8,"justificacion":"valoración o ajuste"}],
--  "pruebas":[{"idPrueba":1,"idItem":2,"puntaje":1,"justificacion":"..."}]}
-- En entrevista usar idSubRubro, nunca idItem. La prueba debe existir.
-- Sin aceptar:true se calcula la propuesta, sin completar fechaEvaluacion.
-- Para aceptar sin cambiar la propuesta omitir puntajeAsignado.
-- Cuando no existe fórmula (porcentaje menor de 100, etc.), la valoración
-- expresa requiere puntajeAsignado y justificación; queda auditada como inicial.
CREATE PROCEDURE app.sp_calcular_puntaje_rubro(
    p_evaluacion INT,p_rubro INT,p_usuario INT,p_sesion BIGINT,
    INOUT p_resultado JSONB DEFAULT NULL,p_decisiones JSONB DEFAULT '{}'
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE m RECORD; c RECORD; fila JSONB; antes JSONB; despues JSONB; auditado JSONB;
    propuestas JSONB:='[]'; id_merito INT; valor NUMERIC; decision_merito JSONB;
    id_detalle INT; prueba_id INT; sub_id SMALLINT; item_id SMALLINT; limite NUMERIC;
    anterior NUMERIC; fecha TIMESTAMPTZ:=date_trunc('second',clock_timestamp());
BEGIN
    PERFORM app.exigir_comision(p_evaluacion,p_usuario,p_sesion);
    IF jsonb_typeof(p_decisiones) IS DISTINCT FROM 'object'
      OR jsonb_typeof(COALESCE(p_decisiones->'meritos','[]'))<>'array'
      OR jsonb_typeof(COALESCE(p_decisiones->'pruebas','[]'))<>'array' THEN
        RAISE EXCEPTION 'decisiones debe ser un objeto con arrays meritos y pruebas.';
    END IF;
    IF EXISTS(SELECT 1 FROM jsonb_array_elements(COALESCE(p_decisiones->'meritos','[]')) a
        GROUP BY a->>'idPresentacion' HAVING count(*)>1) THEN
        RAISE EXCEPTION 'No repetir una presentación en las decisiones del mismo CALL.';
    END IF;
    PERFORM app.resultado_rubro(p_evaluacion,p_rubro); -- comprueba catálogo/evaluación.
    -- No aceptar decisiones para otra presentación o rubro.
    FOR fila IN SELECT value FROM jsonb_array_elements(COALESCE(p_decisiones->'meritos','[]')) LOOP
        SELECT pm.id INTO id_merito FROM app.PresentacionMerito pm
        LEFT JOIN app.Item i ON i.id=pm.idItem JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
        JOIN app.Rubro r ON r.id=s.idRubro
        JOIN app.AsignacionComision ac ON ac.idPostulacion=pm.idPostulacion
        JOIN app.EvaluacionLegajo e ON e.idComisionAsignada=ac.id AND e.id=p_evaluacion
        WHERE pm.id=(fila->>'idPresentacion')::INT AND r.numero=p_rubro;
        IF NOT FOUND THEN RAISE EXCEPTION 'La presentación de la decisión no pertenece a este rubro/evaluación.'; END IF;
        INSERT INTO app.EvaluacionMerito(idEvaluacionLegajo,idPresentacionM)
        VALUES(p_evaluacion,id_merito) ON CONFLICT(idEvaluacionLegajo,idPresentacionM) DO NOTHING;
        IF fila ? 'cantidadAcreditada' THEN
            IF EXISTS(SELECT 1 FROM app.EvaluacionMerito em JOIN app.AjustePuntaje a ON a.idEvalMerito=em.id
                WHERE em.idEvaluacionLegajo=p_evaluacion AND em.idPresentacionM=id_merito
                  AND em.cantidadAcreditada IS DISTINCT FROM (fila->>'cantidadAcreditada')::SMALLINT) THEN
                RAISE EXCEPTION 'No cambiar cantidades de una calificación con ajustes históricos.';
            END IF;
            SELECT to_jsonb(em) INTO antes FROM app.EvaluacionMerito em
            WHERE idEvaluacionLegajo=p_evaluacion AND idPresentacionM=id_merito;
            UPDATE app.EvaluacionMerito em SET cantidadAcreditada=(fila->>'cantidadAcreditada')::SMALLINT
            WHERE idEvaluacionLegajo=p_evaluacion AND idPresentacionM=id_merito RETURNING to_jsonb(em) INTO despues;
            IF antes IS DISTINCT FROM despues THEN
                CALL app.sp_auditar_operacion(p_usuario,p_sesion,'ACREDITAR_CANTIDAD_MERITO',antes,despues,auditado);
            END IF;
        END IF;
    END LOOP;
    -- Generar registros pendientes también cuando solo se solicita la propuesta.
    INSERT INTO app.EvaluacionMerito(idEvaluacionLegajo,idPresentacionM)
    SELECT p_evaluacion,pm.id FROM app.PresentacionMerito pm
    LEFT JOIN app.Item i ON i.id=pm.idItem JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
    JOIN app.Rubro r ON r.id=s.idRubro
    JOIN app.AsignacionComision ac ON ac.idPostulacion=pm.idPostulacion
    JOIN app.EvaluacionLegajo e ON e.idComisionAsignada=ac.id AND e.id=p_evaluacion
    WHERE r.numero=p_rubro AND pm.estado<>'2'
    ON CONFLICT(idEvaluacionLegajo,idPresentacionM) DO NOTHING;

    -- Cargos con períodos coincidentes: observar todas las presentaciones afectadas.
    IF p_rubro=6 THEN
        FOR m IN WITH cargos AS (
            SELECT pm.id,(rm.datosEspecíficos#>>'{cargo,fecha_inicio}')::DATE AS inicio,
                (rm.datosEspecíficos#>>'{cargo,fecha_fin}')::DATE AS fin
            FROM app.PresentacionMerito pm JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito
            JOIN app.Item i ON i.id=pm.idItem JOIN app.SubRubro s ON s.id=i.idSubRubro
            JOIN app.Rubro r ON r.id=s.idRubro
            JOIN app.ValidacionDocumento vd ON vd.idPresentacionM=pm.id AND vd.decision
            JOIN app.AsignacionComision ac ON ac.idPostulacion=pm.idPostulacion
            JOIN app.EvaluacionLegajo e ON e.idComisionAsignada=ac.id AND e.id=p_evaluacion
            WHERE r.numero=6 AND s.orden=1 AND pm.estado IN ('0','1')
        ) SELECT a.id FROM cargos a WHERE EXISTS(SELECT 1 FROM cargos b
            WHERE a.id<>b.id AND a.inicio<=b.fin AND b.inicio<=a.fin)
        LOOP
            PERFORM app.observar_presentacion(m.id,'Período de cargo superpuesto; requiere revisión de comisión.',p_usuario,p_sesion);
        END LOOP;
    END IF;
    -- Idiomas: empates de nivel se observan; los niveles inferiores se rechazan.
    IF p_rubro=8 THEN
        FOR m IN WITH candidatos AS (
            SELECT pm.id,i.puntajePorUnidad AS puntos,
                max(i.puntajePorUnidad) OVER (PARTITION BY lower(btrim(rm.datosEspecíficos#>>'{idioma,codigo}'))) AS superior,
                count(*) OVER (PARTITION BY lower(btrim(rm.datosEspecíficos#>>'{idioma,codigo}')),i.puntajePorUnidad) AS empatados
            FROM app.PresentacionMerito pm JOIN app.RegistroMerito rm ON rm.id=pm.idRegistroMerito
            JOIN app.Item i ON i.id=pm.idItem JOIN app.SubRubro s ON s.id=i.idSubRubro
            JOIN app.Rubro r ON r.id=s.idRubro
            JOIN app.ValidacionDocumento vd ON vd.idPresentacionM=pm.id AND vd.decision
            JOIN app.AsignacionComision ac ON ac.idPostulacion=pm.idPostulacion
            JOIN app.EvaluacionLegajo e ON e.idComisionAsignada=ac.id AND e.id=p_evaluacion
            WHERE r.numero=8 AND pm.estado IN ('0','1')
              AND NULLIF(btrim(rm.datosEspecíficos#>>'{idioma,codigo}'),'') IS NOT NULL
              AND (rm.datosEspecíficos#>>'{idioma,es_materno}')::BOOLEAN IS FALSE
              AND ((rm.datosEspecíficos#>>'{idioma,certificado_instituto_unp}')::BOOLEAN
                OR (rm.datosEspecíficos#>>'{idioma,certificado_instituto_acreditado}')::BOOLEAN)
        ) SELECT * FROM candidatos WHERE empatados>1 OR puntos<superior LOOP
            IF m.empatados>1 THEN
                PERFORM app.observar_presentacion(m.id,'Certificados del mismo idioma y nivel; requiere revisión de comisión.',p_usuario,p_sesion);
            ELSE
                SELECT to_jsonb(pm) INTO antes FROM app.PresentacionMerito pm WHERE id=m.id;
                UPDATE app.PresentacionMerito pm SET estado='2' WHERE id=m.id RETURNING to_jsonb(pm) INTO despues;
                CALL app.sp_auditar_operacion(p_usuario,p_sesion,'RECHAZAR_CERTIFICADO_IDIOMA_INFERIOR',antes,despues,auditado);
            END IF;
        END LOOP;
    END IF;
    FOR m IN SELECT em.*,pm.id AS presentacion,pm.estado,r.numero,s.orden,
        COALESCE(i.limiteAplicable,s.puntajeMaximo) AS maximo
        FROM app.EvaluacionMerito em JOIN app.PresentacionMerito pm ON pm.id=em.idPresentacionM
        LEFT JOIN app.Item i ON i.id=pm.idItem JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
        JOIN app.Rubro r ON r.id=s.idRubro WHERE em.idEvaluacionLegajo=p_evaluacion AND r.numero=p_rubro
        ORDER BY em.id LOOP
        IF m.puntajeAsignado>m.maximo THEN
            RAISE EXCEPTION 'El puntaje asignado del mérito % supera el máximo del concepto.',m.id;
        END IF;
        SELECT * INTO c FROM app.propuesta_merito(m.id);
        IF c.puntos IS NULL AND m.fechaEvaluacion IS NOT NULL AND c.motivo IN (
            'La comisión debe asignar el puntaje según el porcentaje informado.',
            'Resultado decimal fuera de los intervalos definidos; requiere valoración.') THEN
            c.puntos:=m.puntajeCalculado; c.bono:=m.aplicaBonificacion;
        END IF;
        IF m.puntajeCalculado IS DISTINCT FROM c.puntos AND EXISTS(
            SELECT 1 FROM app.AjustePuntaje WHERE idEvalMerito=m.id) THEN
            RAISE EXCEPTION 'La evidencia cambió tras un ajuste; requiere rectificación explícita del historial.';
        END IF;
        SELECT value INTO decision_merito FROM jsonb_array_elements(COALESCE(p_decisiones->'meritos','[]'))
        WHERE (value->>'idPresentacion')::INT=m.presentacion;
        antes:=to_jsonb(m); valor:=NULL;
        IF COALESCE((decision_merito->>'aceptar')::BOOLEAN,FALSE) THEN
            IF m.estado<>'0' OR NOT EXISTS(SELECT 1 FROM app.ValidacionDocumento
                WHERE idPresentacionM=m.presentacion AND decision IS TRUE) THEN
                RAISE EXCEPTION 'No aceptar un mérito sin validación favorable o rechazado/observado.';
            END IF;
            valor:=COALESCE((decision_merito->>'puntajeAsignado')::NUMERIC,c.puntos);
            IF c.puntos IS NULL THEN
                IF m.numero NOT IN (4,10) OR m.cantidadAcreditada IS NULL OR c.motivo NOT IN (
                    'La comisión debe asignar el puntaje según el porcentaje informado.',
                    'Resultado decimal fuera de los intervalos definidos; requiere valoración.')
                  OR valor IS NULL OR NULLIF(btrim(decision_merito->>'justificacion'),'') IS NULL THEN
                    RAISE EXCEPTION 'No se puede aceptar la propuesta pendiente: %',c.motivo;
                END IF;
                -- Valoración inicial de comisión; no sustituye un cálculo objetivo.
                c.puntos:=valor;
            END IF;
            IF valor<0 OR valor>m.maximo OR valor<>trunc(valor,3) THEN
                RAISE EXCEPTION 'Puntaje fuera del máximo o con más de tres decimales.';
            END IF;
            IF valor IS DISTINCT FROM c.puntos AND NULLIF(btrim(decision_merito->>'justificacion'),'') IS NULL THEN
                RAISE EXCEPTION 'Modificar la propuesta exige justificación.';
            END IF;
            UPDATE app.EvaluacionMerito SET puntajeCalculado=c.puntos,aplicaBonificacion=c.bono,
                puntajeAsignado=COALESCE(puntajeAsignado,c.puntos),fechaEvaluacion=fecha WHERE id=m.id;
            SELECT puntajeAsignado INTO anterior FROM app.EvaluacionMerito WHERE id=m.id;
            IF anterior IS DISTINCT FROM valor THEN
                INSERT INTO app.AjustePuntaje(idEvalMerito,puntajeAnterior,puntajeNuevo,justificacion)
                VALUES(m.id,anterior,valor,decision_merito->>'justificacion');
            END IF;
        ELSE
            UPDATE app.EvaluacionMerito SET puntajeCalculado=c.puntos,aplicaBonificacion=c.bono,
                fechaEvaluacion=CASE WHEN c.puntos IS DISTINCT FROM m.puntajeCalculado THEN NULL ELSE fechaEvaluacion END
            WHERE id=m.id;
        END IF;
        SELECT to_jsonb(em) INTO despues FROM app.EvaluacionMerito em WHERE id=m.id;
        IF (antes-'presentacion'-'estado'-'numero'-'orden'-'maximo') IS DISTINCT FROM despues THEN
            CALL app.sp_auditar_operacion(p_usuario,p_sesion,'CALCULAR_O_CALIFICAR_MERITO',antes,
                despues||jsonb_build_object('justificacion',decision_merito->>'justificacion'),auditado);
        END IF;
        propuestas:=propuestas||jsonb_build_array(jsonb_build_object('idEvaluacionMerito',m.id,
            'idPresentacion',m.presentacion,'puntajeCalculado',c.puntos,'motivo',c.motivo,
            'puntajeAsignado',despues->'puntajeasignado','fechaEvaluacion',despues->'fechaevaluacion'));
    END LOOP;

    FOR fila IN SELECT value FROM jsonb_array_elements(COALESCE(p_decisiones->'pruebas','[]')) LOOP
        IF p_rubro<>5 THEN RAISE EXCEPTION 'Las pruebas solo corresponden al rubro 5.'; END IF;
        prueba_id:=(fila->>'idPrueba')::INT; item_id:=(fila->>'idItem')::SMALLINT;
        sub_id:=(fila->>'idSubRubro')::SMALLINT; valor:=(fila->>'puntaje')::NUMERIC;
        IF (item_id IS NULL)=(sub_id IS NULL) THEN RAISE EXCEPTION 'Indicar solo idItem o idSubRubro.'; END IF;
        SELECT COALESCE(i.limiteAplicable,s.puntajeMaximo),s.id INTO limite,sub_id
        FROM app.SubRubro s LEFT JOIN app.Item i ON i.idSubRubro=s.id AND i.id=item_id
        JOIN app.Rubro r ON r.id=s.idRubro
        JOIN app.Convocatoria cv ON cv.idTablaCalificacion=r.idTablaCalificacion
        JOIN app.Postulacion p ON p.idConvocatoria=cv.id
        JOIN app.AsignacionComision ac ON ac.idPostulacion=p.id
        JOIN app.EvaluacionLegajo e ON e.idComisionAsignada=ac.id AND e.id=p_evaluacion
        JOIN app.EvaluacionPrueba ep ON ep.id=prueba_id AND ep.idEvaluacionLegajo=e.id
        WHERE r.numero=5 AND ((item_id IS NOT NULL AND i.id=item_id AND s.orden=1 AND ep.denominacion='CLASE MAGISTRAL')
          OR (item_id IS NULL AND s.id=sub_id AND s.orden=2 AND ep.denominacion='ENTREVISTA PERSONAL'));
        IF NOT FOUND OR valor IS NULL OR valor<0 OR valor>limite OR valor<>trunc(valor,3) THEN
            RAISE EXCEPTION 'Prueba/concepto incorrecto o puntaje fuera del máximo.';
        END IF;
        SELECT id,puntaje,to_jsonb(d) INTO id_detalle,anterior,antes FROM app.PruebaEvaluacionDetalle d
        WHERE idPruebaEvaluacion=prueba_id AND (idItem=item_id OR (item_id IS NULL AND idSubRubro=sub_id));
        IF NOT FOUND THEN
            INSERT INTO app.PruebaEvaluacionDetalle(idPruebaEvaluacion,idItem,idSubRubro,denominacion,puntaje,fechaRegistro)
            VALUES(prueba_id,item_id,CASE WHEN item_id IS NULL THEN sub_id END,
                COALESCE((SELECT descripcion FROM app.Item WHERE id=item_id),
                         (SELECT descripcion FROM app.SubRubro WHERE id=sub_id)),valor,fecha)
            RETURNING id INTO id_detalle;
        ELSIF anterior IS NULL THEN
            UPDATE app.PruebaEvaluacionDetalle SET puntaje=valor,fechaRegistro=fecha WHERE id=id_detalle;
        ELSIF anterior IS DISTINCT FROM valor THEN
            INSERT INTO app.AjustePuntaje(idEPruebaDetalle,puntajeAnterior,puntajeNuevo,justificacion)
            VALUES(id_detalle,anterior,valor,fila->>'justificacion');
        END IF;
        SELECT to_jsonb(d) INTO despues FROM app.PruebaEvaluacionDetalle d WHERE id=id_detalle;
        CALL app.sp_auditar_operacion(p_usuario,p_sesion,'CALIFICAR_PRUEBA',antes,despues,auditado);
    END LOOP;
    -- Un registro por prueba y un registro por criterio.
    IF EXISTS(SELECT 1 FROM app.EvaluacionPrueba WHERE idEvaluacionLegajo=p_evaluacion
        GROUP BY denominacion HAVING count(*)>1)
      OR EXISTS(SELECT 1 FROM app.PruebaEvaluacionDetalle d JOIN app.EvaluacionPrueba ep ON ep.id=d.idPruebaEvaluacion
        WHERE ep.idEvaluacionLegajo=p_evaluacion GROUP BY d.idPruebaEvaluacion,d.idItem,d.idSubRubro HAVING count(*)>1) THEN
        RAISE EXCEPTION 'No duplicar pruebas ni sus criterios.';
    END IF;
    IF p_rubro=5 THEN
        IF EXISTS (SELECT 1 FROM app.PruebaEvaluacionDetalle d
            JOIN app.EvaluacionPrueba ep ON ep.id=d.idPruebaEvaluacion
            LEFT JOIN app.Item i ON i.id=d.idItem
            LEFT JOIN app.SubRubro s ON s.id=COALESCE(d.idSubRubro,i.idSubRubro)
            LEFT JOIN app.Rubro r ON r.id=s.idRubro
            JOIN app.EvaluacionLegajo e ON e.id=ep.idEvaluacionLegajo
            JOIN app.AsignacionComision ac ON ac.id=e.idComisionAsignada
            JOIN app.Postulacion p ON p.id=ac.idPostulacion JOIN app.Convocatoria cv ON cv.id=p.idConvocatoria
            WHERE ep.idEvaluacionLegajo=p_evaluacion AND
              (r.numero IS DISTINCT FROM 5 OR r.idTablaCalificacion IS DISTINCT FROM cv.idTablaCalificacion
               OR (ep.denominacion='CLASE MAGISTRAL' AND (s.orden<>1 OR d.idItem IS NULL))
               OR (ep.denominacion='ENTREVISTA PERSONAL' AND (s.orden<>2 OR d.idSubRubro IS NULL))
               OR d.puntaje>COALESCE(i.limiteAplicable,s.puntajeMaximo))) THEN
            RAISE EXCEPTION 'Existen detalles de prueba fuera de catálogo, criterio o máximo.';
        END IF;
        UPDATE app.EvaluacionPrueba ep SET puntajeTotal=x.total,
            fechaEvaluacion=CASE WHEN x.total IS NOT NULL THEN COALESCE(ep.fechaEvaluacion,fecha) END
        FROM (SELECT p.id,CASE WHEN count(d.id)=(SELECT greatest(count(i.id),1)
            FROM app.SubRubro s LEFT JOIN app.Item i ON i.idSubRubro=s.id
            JOIN app.Rubro r ON r.id=s.idRubro
            JOIN app.Convocatoria cv ON cv.idTablaCalificacion=r.idTablaCalificacion
            JOIN app.Postulacion po ON po.idConvocatoria=cv.id
            JOIN app.AsignacionComision ac ON ac.idPostulacion=po.id
            JOIN app.EvaluacionLegajo el ON el.idComisionAsignada=ac.id AND el.id=p_evaluacion
            WHERE r.numero=5 AND s.orden=CASE p.denominacion WHEN 'CLASE MAGISTRAL' THEN 1 ELSE 2 END)
            AND bool_and(d.puntaje IS NOT NULL AND d.fechaRegistro IS NOT NULL)
            THEN sum(d.puntaje) END AS total FROM app.EvaluacionPrueba p
            LEFT JOIN app.PruebaEvaluacionDetalle d ON d.idPruebaEvaluacion=p.id
            WHERE p.idEvaluacionLegajo=p_evaluacion GROUP BY p.id) x WHERE ep.id=x.id;
    END IF;
    p_resultado:=app.resultado_rubro(p_evaluacion,p_rubro)||jsonb_build_object('propuestas',propuestas);
END $$;

-- 2. sp_recalcular_total_evaluacion: no acepta propuestas ni elimina ajustes.
CREATE PROCEDURE app.sp_recalcular_total_evaluacion(
    p_evaluacion INT,p_usuario INT,p_sesion BIGINT,INOUT p_resultado JSONB DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE rubro_fila RECORD; parte JSONB; rubros JSONB:='[]'; total NUMERIC:=0;
    pendientes INT:=0; minimo NUMERIC; antes JSONB; despues JSONB; auditado JSONB;
BEGIN
    PERFORM app.exigir_comision(p_evaluacion,p_usuario,p_sesion);
    SELECT to_jsonb(e) INTO antes FROM app.EvaluacionLegajo e WHERE id=p_evaluacion;
    FOR rubro_fila IN SELECT r.numero,t.puntajeMinimo FROM app.EvaluacionLegajo e
        JOIN app.AsignacionComision ac ON ac.id=e.idComisionAsignada
        JOIN app.Postulacion p ON p.id=ac.idPostulacion JOIN app.Convocatoria c ON c.id=p.idConvocatoria
        JOIN app.TablaCalificaciones t ON t.id=c.idTablaCalificacion
        JOIN app.Rubro r ON r.idTablaCalificacion=t.id WHERE e.id=p_evaluacion ORDER BY r.numero LOOP
        minimo:=rubro_fila.puntajeMinimo;
        CALL app.sp_calcular_puntaje_rubro(p_evaluacion,rubro_fila.numero,p_usuario,p_sesion,parte);
        total:=total+(parte->>'puntaje')::NUMERIC;
        pendientes:=pendientes+(parte->>'pendientes')::INT;
        rubros:=rubros||jsonb_build_array(parte);
    END LOOP;
    IF minimo IS NULL THEN RAISE EXCEPTION 'La tabla de la convocatoria no tiene rubros.'; END IF;
    UPDATE app.EvaluacionLegajo SET puntajeTotal=trunc(total,3),puntajePorRubro=rubros,
        cumpleMinimo=CASE WHEN pendientes=0 THEN total>=minimo END WHERE id=p_evaluacion;
    SELECT to_jsonb(e) INTO despues FROM app.EvaluacionLegajo e WHERE id=p_evaluacion;
    IF antes IS DISTINCT FROM despues THEN
        CALL app.sp_auditar_operacion(p_usuario,p_sesion,'RECALCULAR_TOTAL_EVALUACION',antes,despues,auditado);
    END IF;
    p_resultado:=jsonb_build_object('idEvaluacion',p_evaluacion,'puntajeTotal',trunc(total,3),
        'cumpleMinimo',despues->'cumpleminimo','pendientes',pendientes,'rubros',rubros);
END $$;

-- 3. sp_registrar_legajo_completo: docente existente -> legajo único -> méritos
-- -> versiones. No registra postulación ni crea cuentas/docentes implícitamente.
-- p_meritos: [{"descripcion":"...","fechaMerito":"2020-01-01",
-- "tipoDocumento":null,"datosEspecificos":{},"versiones":[
-- {"nombreArchivo":"a.pdf","rutaDocumento":"ruta/a.pdf","numeroVersion":1}]}]
CREATE PROCEDURE app.sp_registrar_legajo_completo(
    p_docente INT,p_fecha DATE,p_meritos JSONB,p_usuario INT,p_sesion BIGINT,
    INOUT p_resultado JSONB DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE m JSONB; v RECORD; legajo_id INT; merito_id INT; version_id INT;
    resultado_meritos JSONB:='[]'; versiones JSONB; auditado JSONB;
BEGIN
    UPDATE app.ControlReglasImplementacion SET marca=NOT marca WHERE id;
    PERFORM app.exigir_sesion(p_usuario,p_sesion);
    PERFORM 1 FROM app.Docente WHERE id=p_docente FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'El docente no existe.'; END IF;
    IF NOT EXISTS(SELECT 1 FROM app.Usuario WHERE id=p_usuario AND
        (idDocente=p_docente OR esAdministrador)) THEN
        RAISE EXCEPTION 'Solo el titular o un administrador puede registrar este legajo.' USING ERRCODE='42501';
    END IF;
    IF jsonb_typeof(p_meritos) IS DISTINCT FROM 'array' OR p_fecha IS NULL THEN
        RAISE EXCEPTION 'Indicar fecha de apertura y array de méritos (puede estar vacío).';
    END IF;
    PERFORM set_config('legajos.id_usuario',p_usuario::TEXT,TRUE);
    PERFORM set_config('legajos.id_sesion',p_sesion::TEXT,TRUE);
    INSERT INTO app.Legajo(idDocente,fechaApertura) VALUES(p_docente,p_fecha) RETURNING id INTO legajo_id;
    FOR m IN SELECT value FROM jsonb_array_elements(p_meritos) LOOP
        IF NULLIF(btrim(m->>'descripcion'),'') IS NULL OR (m->>'fechaMerito') IS NULL
          OR jsonb_typeof(m->'versiones') IS DISTINCT FROM 'array' THEN
            RAISE EXCEPTION 'Cada mérito requiere descripción, fecha y array versiones.';
        END IF;
        INSERT INTO app.RegistroMerito(idLegajo,descripcion,fechaMerito,tipoDocumento,datosEspecíficos)
        VALUES(legajo_id,m->>'descripcion',(m->>'fechaMerito')::DATE,
            (m->>'tipoDocumento')::SMALLINT,(m->'datosEspecificos')::JSON) RETURNING id INTO merito_id;
        versiones:='[]';
        FOR v IN SELECT value,ordinality FROM jsonb_array_elements(m->'versiones') WITH ORDINALITY LOOP
            IF NULLIF(btrim(v.value->>'nombreArchivo'),'') IS NULL
              OR NULLIF(btrim(COALESCE(v.value->>'rutaDocumento', v.value->>'rutaArchivo')),'') IS NULL THEN
                RAISE EXCEPTION 'Cada versión requiere nombreArchivo y rutaDocumento.';
            END IF;
            INSERT INTO app.VersionDocumento(idRegistroMerito,numeroVersion,nombreArchivo,rutaDocumento)
            VALUES(merito_id,COALESCE((v.value->>'numeroVersion')::SMALLINT,v.ordinality::SMALLINT),
                v.value->>'nombreArchivo',COALESCE(v.value->>'rutaDocumento', v.value->>'rutaArchivo')) RETURNING id INTO version_id;
            versiones:=versiones||jsonb_build_array(version_id);
        END LOOP;
        resultado_meritos:=resultado_meritos||jsonb_build_array(jsonb_build_object('idRegistroMerito',merito_id,'versiones',versiones));
    END LOOP;
    p_resultado:=jsonb_build_object('idLegajo',legajo_id,'idDocente',p_docente,'meritos',resultado_meritos);
    CALL app.sp_auditar_operacion(p_usuario,p_sesion,'REGISTRAR_LEGAJO_COMPLETO',NULL,
        p_resultado||jsonb_build_object('datosMeritos',p_meritos),auditado);
END $$;

-- 4. sp_cerrar_evaluacion_con_acta: conserva el nombre solicitado, pero crea
-- InformeEvaluacion. No existe tabla Acta. El informe conserva una instantánea.
-- La publicación es explícita (p_publicar=FALSE por defecto).
CREATE PROCEDURE app.sp_cerrar_evaluacion_con_acta(
    p_evaluacion INT,p_numero INT,p_recomendacion TEXT,p_contenido JSONB,
    p_usuario INT,p_sesion BIGINT,INOUT p_resultado JSONB DEFAULT NULL,p_publicar BOOLEAN DEFAULT FALSE
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE resumen JSONB; documento JSONB; antes JSONB; despues JSONB; auditado JSONB;
    informe_id INT; version_nueva INT; fecha TIMESTAMPTZ:=date_trunc('second',clock_timestamp());
BEGIN
    PERFORM app.exigir_comision(p_evaluacion,p_usuario,p_sesion);
    IF NULLIF(btrim(p_recomendacion),'') IS NULL OR length(p_recomendacion)>3000
      OR p_numero IS NULL OR p_numero<1 OR p_numero>32767
      OR p_publicar IS NULL OR jsonb_typeof(p_contenido) IS DISTINCT FROM 'object' THEN
        RAISE EXCEPTION 'Indicar número válido, recomendación y contenido JSON de objeto.';
    END IF;
    CALL app.sp_recalcular_total_evaluacion(p_evaluacion,p_usuario,p_sesion,resumen);
    IF (resumen->>'pendientes')::INT<>0 THEN RAISE EXCEPTION 'No cerrar: hay documentos, propuestas o pruebas pendientes.'; END IF;
    SELECT to_jsonb(e) INTO antes FROM app.EvaluacionLegajo e WHERE id=p_evaluacion;
    UPDATE app.EvaluacionLegajo SET fechaConclusion=fecha,estado='1',recomendacion=p_recomendacion
    WHERE id=p_evaluacion;
    SELECT to_jsonb(e) INTO despues FROM app.EvaluacionLegajo e WHERE id=p_evaluacion;
    SELECT COALESCE(max(version),0)+1 INTO version_nueva FROM app.InformeEvaluacion WHERE idEvaluacionLegajo=p_evaluacion;
    documento:=p_contenido||jsonb_build_object('evaluacion',despues,'resultado',resumen,
        'recomendacion',p_recomendacion,'meritos',COALESCE((SELECT jsonb_agg(to_jsonb(em) ORDER BY em.id)
          FROM app.EvaluacionMerito em WHERE em.idEvaluacionLegajo=p_evaluacion),'[]'),
        'pruebas',COALESCE((SELECT jsonb_agg(to_jsonb(ep)||jsonb_build_object('detalles',
          COALESCE((SELECT jsonb_agg(to_jsonb(d) ORDER BY d.id) FROM app.PruebaEvaluacionDetalle d
          WHERE d.idPruebaEvaluacion=ep.id),'[]')) ORDER BY ep.id)
          FROM app.EvaluacionPrueba ep WHERE ep.idEvaluacionLegajo=p_evaluacion),'[]'));
    INSERT INTO app.InformeEvaluacion(idEvaluacionLegajo,numero,version,fechaEmision,contenido,estadoPublicacion,fechaPublicacion)
    VALUES(p_evaluacion,p_numero,version_nueva,fecha,documento,p_publicar,CASE WHEN p_publicar THEN fecha END)
    RETURNING id INTO informe_id;
    p_resultado:=jsonb_build_object('idInforme',informe_id,'version',version_nueva,'publicado',p_publicar,'resultado',resumen);
    CALL app.sp_auditar_operacion(p_usuario,p_sesion,'CERRAR_EVALUACION_CON_INFORME',antes,
        despues||jsonb_build_object('idInforme',informe_id),auditado);
END $$;

-- 6. sp_obtener_resultados_docente.
-- p_vista: EVALUACIONES o INFORMES_PUBLICADOS. Siempre incluye desglose.
-- Titular/admin: sus resultados; comisionado vigente: solo los que tiene asignados.
CREATE PROCEDURE app.sp_obtener_resultados_docente(
    p_docente INT,p_vista TEXT,p_usuario INT,p_sesion BIGINT,INOUT p_resultado JSONB DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE acceso_total BOOLEAN;
BEGIN
    PERFORM app.exigir_sesion(p_usuario,p_sesion);
    IF NOT EXISTS(SELECT 1 FROM app.Docente WHERE id=p_docente) THEN RAISE EXCEPTION 'Docente inexistente.'; END IF;
    IF p_vista IS NULL OR p_vista NOT IN ('EVALUACIONES','INFORMES_PUBLICADOS') THEN
        RAISE EXCEPTION 'vista debe ser EVALUACIONES o INFORMES_PUBLICADOS.';
    END IF;
    SELECT idDocente=p_docente OR esAdministrador INTO acceso_total FROM app.Usuario WHERE id=p_usuario;
    IF NOT COALESCE(acceso_total,FALSE) AND NOT EXISTS(
        SELECT 1 FROM app.MiembroComision mc JOIN app.AsignacionComision ac ON ac.idComision=mc.idComision
        JOIN app.Postulacion p ON p.id=ac.idPostulacion JOIN app.Legajo l ON l.id=p.idLegajo
        WHERE l.idDocente=p_docente AND mc.idUsuario=p_usuario AND mc.fechaIncorporacion<=CURRENT_DATE
          AND (mc.fechaTermino IS NULL OR mc.fechaTermino>CURRENT_DATE)) THEN
        RAISE EXCEPTION 'Sin acceso a los resultados del docente.' USING ERRCODE='42501';
    END IF;
    IF p_vista='EVALUACIONES' THEN
        SELECT COALESCE(jsonb_agg(to_jsonb(e)||jsonb_build_object('idConvocatoria',p.idConvocatoria,
            'idTablaCalificacion',c.idTablaCalificacion,'desglose',e.puntajePorRubro) ORDER BY e.fechaInicio,e.id),'[]')
        INTO p_resultado FROM app.EvaluacionLegajo e JOIN app.AsignacionComision ac ON ac.id=e.idComisionAsignada
        JOIN app.Postulacion p ON p.id=ac.idPostulacion JOIN app.Convocatoria c ON c.id=p.idConvocatoria
        JOIN app.Legajo l ON l.id=p.idLegajo WHERE l.idDocente=p_docente AND (COALESCE(acceso_total,FALSE)
        OR EXISTS(SELECT 1 FROM app.MiembroComision mc WHERE mc.idComision=ac.idComision AND mc.idUsuario=p_usuario
            AND mc.fechaIncorporacion<=CURRENT_DATE AND (mc.fechaTermino IS NULL OR mc.fechaTermino>CURRENT_DATE)));
    ELSE
        SELECT COALESCE(jsonb_agg(to_jsonb(i)||jsonb_build_object('desglose',i.contenido#>'{resultado,rubros}')
            ORDER BY i.fechaPublicacion,i.id),'[]') INTO p_resultado
        FROM app.InformeEvaluacion i JOIN app.EvaluacionLegajo e ON e.id=i.idEvaluacionLegajo
        JOIN app.AsignacionComision ac ON ac.id=e.idComisionAsignada
        JOIN app.Postulacion p ON p.id=ac.idPostulacion JOIN app.Legajo l ON l.id=p.idLegajo
        WHERE l.idDocente=p_docente AND i.estadoPublicacion AND (COALESCE(acceso_total,FALSE)
        OR EXISTS(SELECT 1 FROM app.MiembroComision mc WHERE mc.idComision=ac.idComision AND mc.idUsuario=p_usuario
            AND mc.fechaIncorporacion<=CURRENT_DATE AND (mc.fechaTermino IS NULL OR mc.fechaTermino>CURRENT_DATE)));
    END IF;
END $$;

-- Automatización de propuestas: validación favorable o cantidad acreditada
-- disponible. Nunca acepta ni ajusta automáticamente la propuesta.
-- Para UPDATE/INSERT directos, configurar legajos.id_usuario/id_sesion en la
-- misma transacción, igual que exige la auditoría de validación del script 03.
-- Una carga de EvaluacionMerito sin contexto conserva el registro pendiente;
-- el cálculo puede solicitarse posteriormente mediante el procedimiento.
CREATE FUNCTION app.proponer_tras_validacion_o_cantidad() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE usuario_id INT; sesion_id BIGINT; presentacion INT; fila RECORD; salida JSONB;
BEGIN
    IF pg_trigger_depth()>1 THEN RETURN NEW; END IF;
    IF TG_TABLE_NAME='validaciondocumento' THEN
        IF NEW.decision IS DISTINCT FROM TRUE THEN RETURN NEW; END IF;
        presentacion:=NEW.idPresentacionM;
    ELSE
        IF NEW.cantidadAcreditada IS NULL THEN RETURN NEW; END IF;
        presentacion:=NEW.idPresentacionM;
    END IF;
    usuario_id:=NULLIF(current_setting('legajos.id_usuario',TRUE),'')::INT;
    sesion_id:=NULLIF(current_setting('legajos.id_sesion',TRUE),'')::BIGINT;
    IF usuario_id IS NULL OR sesion_id IS NULL THEN
        IF TG_TABLE_NAME='validaciondocumento' THEN
            RAISE EXCEPTION 'La validación favorable requiere contexto de usuario y sesión.';
        END IF;
        RETURN NEW;
    END IF;
    FOR fila IN SELECT DISTINCT e.id,r.numero FROM app.PresentacionMerito pm
        LEFT JOIN app.Item i ON i.id=pm.idItem
        JOIN app.SubRubro s ON s.id=COALESCE(pm.idSubRubro,i.idSubRubro)
        JOIN app.Rubro r ON r.id=s.idRubro
        JOIN app.AsignacionComision ac ON ac.idPostulacion=pm.idPostulacion
        JOIN app.EvaluacionLegajo e ON e.idComisionAsignada=ac.id
        WHERE pm.id=presentacion AND e.fechaConclusion IS NULL
          AND (TG_TABLE_NAME='validaciondocumento' OR e.id=(to_jsonb(NEW)->>'idevaluacionlegajo')::INT)
    LOOP
        CALL app.sp_calcular_puntaje_rubro(fila.id,fila.numero,usuario_id,sesion_id,salida);
    END LOOP;
    RETURN NEW;
END $$;

CREATE TRIGGER trg_proponer_tras_validacion
AFTER INSERT OR UPDATE OF decision ON app.ValidacionDocumento
FOR EACH ROW EXECUTE FUNCTION app.proponer_tras_validacion_o_cantidad();
CREATE TRIGGER trg_proponer_tras_cantidad
AFTER INSERT OR UPDATE OF cantidadAcreditada ON app.EvaluacionMerito
FOR EACH ROW EXECUTE FUNCTION app.proponer_tras_validacion_o_cantidad();

-- Ejemplos (IDs reales; no ejecutar durante instalación):
-- CALL app.sp_calcular_puntaje_rubro(1,2,1,1,NULL,
--   '{"meritos":[{"idPresentacion":1,"cantidadAcreditada":1}]}');
-- CALL app.sp_calcular_puntaje_rubro(1,2,1,1,NULL,
--   '{"meritos":[{"idPresentacion":1,"aceptar":true}]}');
-- CALL app.sp_recalcular_total_evaluacion(1,1,1,NULL);
-- CALL app.sp_cerrar_evaluacion_con_acta(1,1,'Recomendación de comisión','{}',1,1,NULL);
-- CALL app.sp_obtener_resultados_docente(1,'EVALUACIONES',1,1,NULL);
-- CALL app.sp_obtener_resultados_docente(1,'INFORMES_PUBLICADOS',1,1,NULL);


-- Permite reutilizar el legajo existente del docente 
-- para añadir nuevos méritos y versiones sin fallar por clave única (idDocente).
CREATE OR REPLACE PROCEDURE app.sp_registrar_legajo_completo(
    p_docente INT, p_fecha DATE, p_meritos JSONB, p_usuario INT, p_sesion BIGINT,
    INOUT p_resultado JSONB DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE m JSONB; v RECORD; legajo_id INT; merito_id INT; version_id INT;
    resultado_meritos JSONB := '[]'; versiones JSONB; auditado JSONB;
BEGIN
    UPDATE app.ControlReglasImplementacion SET marca = NOT marca WHERE id;
    PERFORM app.exigir_sesion(p_usuario, p_sesion);
    PERFORM 1 FROM app.Docente WHERE id = p_docente FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'El docente no existe.'; END IF;
    IF NOT EXISTS(SELECT 1 FROM app.Usuario WHERE id = p_usuario AND
        (idDocente = p_docente OR esAdministrador)) THEN
        RAISE EXCEPTION 'Solo el titular o un administrador puede registrar este legajo.' USING ERRCODE = '42501';
    END IF;
    IF jsonb_typeof(p_meritos) IS DISTINCT FROM 'array' OR p_fecha IS NULL THEN
        RAISE EXCEPTION 'Indicar fecha de apertura y array de méritos (puede estar vacío).';
    END IF;
    PERFORM set_config('legajos.id_usuario', p_usuario::TEXT, TRUE);
    PERFORM set_config('legajos.id_sesion', p_sesion::TEXT, TRUE);

    SELECT id INTO legajo_id FROM app.Legajo WHERE idDocente = p_docente;
    IF legajo_id IS NULL THEN
        INSERT INTO app.Legajo(idDocente, fechaApertura) VALUES(p_docente, p_fecha) RETURNING id INTO legajo_id;
    END IF;

    FOR m IN SELECT value FROM jsonb_array_elements(p_meritos) LOOP
        IF NULLIF(btrim(m->>'descripcion'), '') IS NULL OR (m->>'fechaMerito') IS NULL
          OR jsonb_typeof(m->'versiones') IS DISTINCT FROM 'array' THEN
            RAISE EXCEPTION 'Cada mérito requiere descripción, fecha y array versiones.';
        END IF;
        INSERT INTO app.RegistroMerito(idLegajo, descripcion, fechaMerito, tipoDocumento, datosEspecíficos)
        VALUES(legajo_id, m->>'descripcion', (m->>'fechaMerito')::DATE,
            (m->>'tipoDocumento')::SMALLINT, (m->'datosEspecificos')::JSON) RETURNING id INTO merito_id;
        versiones := '[]';
        FOR v IN SELECT value, ordinality FROM jsonb_array_elements(m->'versiones') WITH ORDINALITY LOOP
            IF NULLIF(btrim(v.value->>'nombreArchivo'), '') IS NULL
              OR NULLIF(btrim(COALESCE(v.value->>'rutaDocumento', v.value->>'rutaArchivo')), '') IS NULL THEN
                RAISE EXCEPTION 'Cada versión requiere nombreArchivo y rutaDocumento.';
            END IF;
            INSERT INTO app.VersionDocumento(idRegistroMerito, numeroVersion, nombreArchivo, rutaDocumento)
            VALUES(merito_id, COALESCE((v.value->>'numeroVersion')::SMALLINT, v.ordinality::SMALLINT),
                v.value->>'nombreArchivo', COALESCE(v.value->>'rutaDocumento', v.value->>'rutaArchivo')) RETURNING id INTO version_id;
            versiones := versiones || jsonb_build_array(version_id);
        END LOOP;
        resultado_meritos := resultado_meritos || jsonb_build_array(jsonb_build_object('idRegistroMerito', merito_id, 'versiones', versiones));
    END LOOP;
    p_resultado := jsonb_build_object('idLegajo', legajo_id, 'idDocente', p_docente, 'meritos', resultado_meritos);
    CALL app.sp_auditar_operacion(p_usuario, p_sesion, 'REGISTRAR_LEGAJO_COMPLETO', NULL,
        p_resultado || jsonb_build_object('datosMeritos', p_meritos), auditado);
END $$;
