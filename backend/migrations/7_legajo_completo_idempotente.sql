-- Permite reutilizar el legajo existente del docente en sp_registrar_legajo_completo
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
