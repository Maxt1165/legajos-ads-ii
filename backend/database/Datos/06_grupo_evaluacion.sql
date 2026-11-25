-- =============================================================================
-- Grupo: EVALUACIÓN (Completo — Parte 3)
-- Orden de ejecución: 01 -> 02 -> 03 -> 04 -> 05 -> 06
-- Tablas incluidas:
--   - Grupo EVALUACIÓN (8 tablas): PresentacionMerito (12 postulaciones cerradas),
--     EvaluacionLegajo (12 cerradas), EvaluacionMerito, EvaluacionPrueba (24),
--     PruebaEvaluacionDetalle (60), AjustePuntaje (2), InformeEvaluacion (12),
--     ReclamoEvaluacion (1)
--   - [Dependencias del Grupo DOCUMENTACIÓN que requieren PresentacionMerito]:
--     ValidacionDocumento, ObservacionDocumental (2), Subsanacion (2)
-- Nota:
--   - No se precargan convocatorias ni postulaciones abiertas 2026; los concursos
--     nuevos se crean desde cero durante la demostración en vivo.
--   - Las 12 postulaciones de convocatorias cerradas quedan evaluadas al 100%,
--     con cálculo exacto vía app.resultado_rubro(), informes publicados,
--     observaciones subsanadas, ajustes de puntaje y reclamo registrado.
-- Requisitos previos: haber ejecutado 01..05.
-- Ejecución idempotente con triggers habilitados.
-- =============================================================================

BEGIN;

-- 1. Presentación de Méritos (para las 12 postulaciones históricas cerradas)
WITH meritos_mapeados AS (
    SELECT
        p.id AS id_postulacion,
        rm.id AS id_merito,
        vd1.id AS id_version_v1,
        rm.descripcion,
        p.fechaHora AS fecha_postulacion,
        doc.dni,
        rm.fechaMerito,
        (rm."datosespecíficos"::JSONB #>> '{encuesta,resultado}')::NUMERIC AS enc_res,
        row_number() OVER (
            PARTITION BY p.id, (rm.descripcion IN (
                'Artículo de investigación científica publicado en revista indizada',
                'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP'
            ))
            ORDER BY rm.fechaMerito, rm.id
        ) AS inv_ord
    FROM app.Postulacion p
    JOIN app.Legajo l ON l.id = p.idLegajo
    JOIN app.Docente doc ON doc.id = l.idDocente
    JOIN app.RegistroMerito rm ON rm.idLegajo = l.id
    JOIN app.VersionDocumento vd1 ON vd1.idRegistroMerito = rm.id AND vd1.numeroVersion = 1
),
conceptos AS (
    SELECT
        m.*,
        CASE
            WHEN m.descripcion LIKE 'Título Profesional%' THEN (
                SELECT sr.id FROM app.SubRubro sr
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 1 AND sr.orden = 1
            )
            WHEN m.descripcion LIKE 'Grado Académico de Maestro%' THEN (
                SELECT sr.id FROM app.SubRubro sr
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 1 AND sr.orden = 2
            )
            WHEN m.descripcion LIKE 'Grado Académico de Doctor%' THEN (
                SELECT sr.id FROM app.SubRubro sr
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 1 AND sr.orden = 3
            )
            WHEN m.descripcion LIKE 'Constancia del Jefe de Departamento por labor de consejería%' THEN (
                SELECT sr.id FROM app.SubRubro sr
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 9 AND sr.orden = 1
            )
            ELSE NULL::SMALLINT
        END AS id_subrubro,
        CASE
            WHEN m.descripcion LIKE 'Certificado como ponente en congreso internacional%'
              OR m.descripcion LIKE 'Certificado de participación como ponente%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 2 AND sr.orden = 1 AND it.descripcion = 'Ponente'
            )
            WHEN m.descripcion LIKE 'Certificado de diplomado universitario%'
              OR m.descripcion LIKE 'Capacitación universitaria de 48 horas%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 2 AND sr.orden = 2
                  AND it.descripcion = 'Capacitación de cuarenta horas hasta tres meses'
            )
            WHEN m.descripcion = 'Artículo de investigación científica publicado en revista indizada'
              OR m.descripcion = 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 3 AND sr.orden = 1
                  AND it.descripcion = CASE WHEN m.inv_ord = 1 THEN 'Un trabajo de investigación' ELSE 'Dos trabajos de investigación' END
            )
            WHEN m.descripcion LIKE 'Informe anual del Departamento Académico%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 4 AND sr.orden = 1 AND it.descripcion = 'Desempeño docente'
            )
            WHEN m.descripcion LIKE 'Resolución de encargatura de dirección%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 6 AND sr.orden = 1
                  AND it.descripcion = 'Secretario académico, director de escuela o jefe de laboratorio'
            )
            WHEN m.descripcion LIKE 'Módulo de enseñanza universitaria%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 7 AND sr.orden = 1 AND it.descripcion = 'Preparación de módulos'
            )
            WHEN m.descripcion LIKE 'Certificado de dominio de idioma%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 8 AND sr.orden = 1 AND it.descripcion = 'Nivel intermedio'
            )
            WHEN m.descripcion LIKE 'Reporte oficial de %encuesta estudiantil%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 10 AND sr.orden = 1
                  AND it.descripcion = CASE
                      WHEN m.enc_res >= 86 THEN 'Encuesta: de 86 a 100 puntos'
                      WHEN m.enc_res >= 76 THEN 'Encuesta: de 76 a 85 puntos'
                      WHEN m.enc_res >= 66 THEN 'Encuesta: de 66 a 75 puntos'
                      ELSE 'Encuesta: de 55 a 65 puntos'
                  END
            )
            WHEN m.descripcion LIKE '%responsabilidad social universitaria%' THEN (
                SELECT it.id FROM app.Item it
                JOIN app.SubRubro sr ON sr.id = it.idSubRubro
                JOIN app.Rubro r ON r.id = sr.idRubro
                JOIN app.TablaCalificaciones t ON t.id = r.idTablaCalificacion
                WHERE t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
                  AND r.numero = 11 AND sr.orden = 1
                  AND it.descripcion = 'Actividad de responsabilidad social universitaria'
            )
            ELSE NULL::SMALLINT
        END AS id_item
    FROM meritos_mapeados m
)
INSERT INTO app.PresentacionMerito (
    idPostulacion, idRegistroMerito, idVersionDoc, idSubRubro, idItem,
    cantidadDeclarada, estado, fechaPresentacion
)
SELECT
    c.id_postulacion,
    c.id_merito,
    c.id_version_v1,
    c.id_subrubro,
    c.id_item,
    1,
    '0',
    c.fecha_postulacion + INTERVAL '1 hour'
FROM conceptos c
ON CONFLICT (idPostulacion, idRegistroMerito) DO NOTHING;

-- 2. [Tablas pertenecientes al Grupo DOCUMENTACIÓN] Validaciones, Observaciones y Subsanaciones
--    Se registran ANTES de EvaluacionLegajo para evitar disparos de propuestas sobre actas cerradas.
DO $$
DECLARE
    v_ctx_user INT;
    v_ctx_sesion BIGINT;
    rec RECORD;
    v_val_id INT;
    v_obs_id INT;
    v_v2_id SMALLINT;
    v_pres_fecha TIMESTAMPTZ;
BEGIN
    SELECT u.id, s.id INTO v_ctx_user, v_ctx_sesion
    FROM app.Usuario u
    JOIN app.SesionUsuario s ON s.idUsuario = u.id
    WHERE u.nombreUsuario = 'admin'
    ORDER BY s.id DESC
    LIMIT 1;

    PERFORM set_config('legajos.id_usuario', v_ctx_user::TEXT, TRUE);
    PERFORM set_config('legajos.id_sesion', v_ctx_sesion::TEXT, TRUE);

    -- ValidacionDocumento favorable para todas las presentaciones de las 12 postulaciones cerradas
    INSERT INTO app.ValidacionDocumento (idPresentacionM, decision, fechaHora)
    SELECT
        pm.id,
        TRUE,
        ((ac.fecha + INTERVAL '2 days') + TIME '10:00:00') AT TIME ZONE 'America/Lima'
    FROM app.PresentacionMerito pm
    JOIN app.Postulacion p ON p.id = pm.idPostulacion
    JOIN app.Convocatoria c ON c.id = p.idConvocatoria
    JOIN app.AsignacionComision ac ON ac.idPostulacion = p.id
    WHERE c.estado = '1'
    ON CONFLICT (idPresentacionM) DO NOTHING;

    -- 2 Observaciones Documentales y 2 Subsanaciones (docentes 90000042 y 09432202)
    FOR rec IN
        SELECT
            doc.dni,
            pm.id AS id_presentacion,
            rm.id AS id_merito,
            vd.id AS id_validacion,
            vd.fechaHora AS fecha_validacion
        FROM app.PresentacionMerito pm
        JOIN app.Postulacion p ON p.id = pm.idPostulacion
        JOIN app.Convocatoria c ON c.id = p.idConvocatoria
        JOIN app.RegistroMerito rm ON rm.id = pm.idRegistroMerito
        JOIN app.Legajo l ON l.id = rm.idLegajo
        JOIN app.Docente doc ON doc.id = l.idDocente
        JOIN app.ValidacionDocumento vd ON vd.idPresentacionM = pm.id
        WHERE c.estado = '1'
          AND doc.dni IN ('90000042', '09432202')
          AND rm.descripcion = 'Certificado de diplomado universitario de especialización (120 horas)'
    LOOP
        SELECT id INTO v_obs_id FROM app.ObservacionDocumental WHERE idValidacion = rec.id_validacion;
        IF v_obs_id IS NULL THEN
            INSERT INTO app.ObservacionDocumental (idValidacion, justificacion, fechaLimite, estado)
            VALUES (
                rec.id_validacion,
                'Adjuntar reverso del certificado con detalle de horas lectivas y acreditación universitaria.',
                rec.fecha_validacion + INTERVAL '3 days',
                TRUE
            )
            RETURNING id INTO v_obs_id;
        END IF;

        SELECT id, fechaHoraRegistro INTO v_v2_id, v_pres_fecha
        FROM app.VersionDocumento
        WHERE idRegistroMerito = rec.id_merito AND numeroVersion = 2;

        IF v_v2_id IS NOT NULL AND NOT EXISTS (
            SELECT 1 FROM app.Subsanacion WHERE idObservacionDocumental = v_obs_id
        ) THEN
            INSERT INTO app.Subsanacion (
                idVersionDocumento, idObservacionDocumental, descripcionRespuesta,
                fechaHoraPresentacion, estadoRevision
            )
            VALUES (
                v_v2_id,
                v_obs_id,
                'Se adjunta copia completa anverso/reverso autenticada por secretaría académica.',
                GREATEST(rec.fecha_validacion, v_pres_fecha) + INTERVAL '1 hour',
                TRUE
            );
        END IF;
    END LOOP;

    PERFORM set_config('legajos.id_usuario', '', TRUE);
    PERFORM set_config('legajos.id_sesion', '', TRUE);
END $$;

-- 3. Evaluaciones, Calificación de Méritos, Pruebas, Ajustes, Informes y Reclamos (12 cerradas)
DO $$
DECLARE
    v_ctx_user INT;
    v_ctx_sesion BIGINT;
    asig RECORD;
    v_eval_id INT;
    v_fecha_ini TIMESTAMPTZ;
    v_fecha_fin TIMESTAMPTZ;
    v_prueba_cm INT;
    v_prueba_ep INT;
    v_det_ajuste INT;
    v_em_ajuste INT;
    v_rubros JSONB;
    v_rubro RECORD;
    v_parte JSONB;
    v_total NUMERIC;
    v_cumple BOOLEAN;
    v_reco TEXT;
    v_estado CHAR(1);
    v_contenido JSONB;
    v_inf_id INT;
    v_num_inf SMALLINT := 0;
BEGIN
    SELECT u.id, s.id INTO v_ctx_user, v_ctx_sesion
    FROM app.Usuario u
    JOIN app.SesionUsuario s ON s.idUsuario = u.id
    WHERE u.nombreUsuario = 'admin'
    ORDER BY s.id DESC
    LIMIT 1;

    -- Mantener contexto limpio durante carga de EvaluacionMerito (para comisiones históricas cerradas)
    PERFORM set_config('legajos.id_usuario', '', TRUE);
    PERFORM set_config('legajos.id_sesion', '', TRUE);

    FOR asig IN
        SELECT
            ac.id AS id_asig,
            p.id AS id_post,
            p.categoriaSolicitada,
            c.idTablaCalificacion,
            c.tipoProceso,
            c.numResolucion,
            doc.dni,
            doc.nombres,
            doc.apellidos,
            ac.fecha AS fecha_asig
        FROM app.AsignacionComision ac
        JOIN app.Postulacion p ON p.id = ac.idPostulacion
        JOIN app.Convocatoria c ON c.id = p.idConvocatoria
        JOIN app.Legajo l ON l.id = p.idLegajo
        JOIN app.Docente doc ON doc.id = l.idDocente
        WHERE c.estado = '1'
        ORDER BY c.fechaApertura, ac.id
    LOOP
        v_num_inf := v_num_inf + 1;
        SELECT id INTO v_eval_id FROM app.EvaluacionLegajo WHERE idComisionAsignada = asig.id_asig;
        IF v_eval_id IS NOT NULL THEN
            CONTINUE;
        END IF;

        v_fecha_ini := ((asig.fecha_asig + INTERVAL '5 days') + TIME '09:00:00') AT TIME ZONE 'America/Lima';
        v_fecha_fin := v_fecha_ini + INTERVAL '4 hours';

        INSERT INTO app.EvaluacionLegajo (idComisionAsignada, fechaInicio, estado)
        VALUES (asig.id_asig, v_fecha_ini, '0')
        RETURNING id INTO v_eval_id;

        -- Calificación de cada mérito presentado
        INSERT INTO app.EvaluacionMerito (
            idEvaluacionLegajo, idPresentacionM, cantidadAcreditada,
            aplicaBonificacion, puntajeCalculado, puntajeAsignado, fechaEvaluacion
        )
        SELECT
            v_eval_id,
            pm.id,
            1,
            CASE
                WHEN r.numero = 2 AND sr.orden = 1 AND COALESCE((rm."datosespecíficos"::JSONB #>> '{evento,caracter_internacional}')::BOOLEAN, FALSE) THEN TRUE
                WHEN r.numero = 2 AND sr.orden = 2 AND COALESCE((rm."datosespecíficos"::JSONB #>> '{capacitacion,extranjero}')::BOOLEAN, FALSE) THEN TRUE
                ELSE FALSE
            END,
            CASE
                WHEN r.numero = 1 THEN sr.puntajeMaximo
                WHEN r.numero = 2 AND sr.orden = 1 THEN
                    CASE WHEN COALESCE((rm."datosespecíficos"::JSONB #>> '{evento,caracter_internacional}')::BOOLEAN, FALSE) THEN 1.500 ELSE 1.000 END
                WHEN r.numero = 2 AND sr.orden = 2 THEN
                    CASE WHEN COALESCE((rm."datosespecíficos"::JSONB #>> '{capacitacion,extranjero}')::BOOLEAN, FALSE) THEN 1.000 ELSE 0.500 END
                WHEN r.numero = 3 THEN it.puntajePorUnidad
                WHEN r.numero = 4 THEN
                    CASE
                        WHEN asig.dni = '90000048' THEN 5.000
                        WHEN COALESCE((rm."datosespecíficos"::JSONB #>> '{informe_departamental,porcentaje_cumplimiento}')::NUMERIC, 100) = 100 THEN 6.000
                        ELSE 4.800
                    END
                WHEN r.numero = 6 THEN 3.600
                WHEN r.numero = 7 THEN 3.000
                WHEN r.numero = 8 THEN 3.000
                WHEN r.numero = 9 AND sr.orden = 1 THEN 4.000
                WHEN r.numero = 10 THEN it.puntajePorUnidad
                WHEN r.numero = 11 THEN 3.000
                ELSE 1.000
            END,
            CASE
                WHEN r.numero = 1 THEN sr.puntajeMaximo
                WHEN r.numero = 2 AND sr.orden = 1 THEN
                    CASE WHEN COALESCE((rm."datosespecíficos"::JSONB #>> '{evento,caracter_internacional}')::BOOLEAN, FALSE) THEN 1.500 ELSE 1.000 END
                WHEN r.numero = 2 AND sr.orden = 2 THEN
                    CASE WHEN COALESCE((rm."datosespecíficos"::JSONB #>> '{capacitacion,extranjero}')::BOOLEAN, FALSE) THEN 1.000 ELSE 0.500 END
                WHEN r.numero = 3 THEN it.puntajePorUnidad
                WHEN r.numero = 4 THEN
                    CASE
                        WHEN asig.dni = '90000048' THEN 5.000
                        WHEN COALESCE((rm."datosespecíficos"::JSONB #>> '{informe_departamental,porcentaje_cumplimiento}')::NUMERIC, 100) = 100 THEN 6.000
                        ELSE 4.800
                    END
                WHEN r.numero = 6 THEN 3.600
                WHEN r.numero = 7 THEN 3.000
                WHEN r.numero = 8 THEN 3.000
                WHEN r.numero = 9 AND sr.orden = 1 THEN 4.000
                WHEN r.numero = 10 THEN it.puntajePorUnidad
                WHEN r.numero = 11 THEN 3.000
                ELSE 1.000
            END,
            v_fecha_ini + INTERVAL '1 hour'
        FROM app.PresentacionMerito pm
        JOIN app.RegistroMerito rm ON rm.id = pm.idRegistroMerito
        LEFT JOIN app.Item it ON it.id = pm.idItem
        JOIN app.SubRubro sr ON sr.id = COALESCE(pm.idSubRubro, it.idSubRubro)
        JOIN app.Rubro r ON r.id = sr.idRubro
        WHERE pm.idPostulacion = asig.id_post;

        -- Pruebas: CLASE MAGISTRAL y ENTREVISTA PERSONAL
        INSERT INTO app.EvaluacionPrueba (idEvaluacionLegajo, denominacion, puntajeTotal, fechaEvaluacion)
        VALUES (
            v_eval_id,
            'CLASE MAGISTRAL',
            CASE
                WHEN asig.dni IN ('90000102', '02848390') THEN 4.000
                WHEN asig.dni = '90000042' THEN 7.700
                ELSE 8.000
            END,
            v_fecha_ini + INTERVAL '2 hours'
        )
        RETURNING id INTO v_prueba_cm;

        INSERT INTO app.EvaluacionPrueba (idEvaluacionLegajo, denominacion, puntajeTotal, fechaEvaluacion)
        VALUES (
            v_eval_id,
            'ENTREVISTA PERSONAL',
            CASE WHEN asig.dni IN ('90000102', '02848390') THEN 1.000 ELSE 2.000 END,
            v_fecha_ini + INTERVAL '2 hours 30 minutes'
        )
        RETURNING id INTO v_prueba_ep;

        INSERT INTO app.PruebaEvaluacionDetalle (
            idSubRubro, idItem, idPruebaEvaluacion, denominacion, puntaje, fechaRegistro
        )
        SELECT
            NULL,
            it.id,
            v_prueba_cm,
            it.descripcion,
            CASE
                WHEN asig.dni IN ('90000102', '02848390') THEN it.puntajePorUnidad * 0.5
                WHEN asig.dni = '90000042' AND it.descripcion = 'Uso apropiado de recursos didácticos' THEN 0.700
                ELSE it.puntajePorUnidad
            END,
            v_fecha_ini + INTERVAL '2 hours'
        FROM app.Item it
        JOIN app.SubRubro sr ON sr.id = it.idSubRubro
        JOIN app.Rubro r ON r.id = sr.idRubro
        WHERE r.idTablaCalificacion = asig.idTablaCalificacion AND r.numero = 5 AND sr.orden = 1;

        INSERT INTO app.PruebaEvaluacionDetalle (
            idSubRubro, idItem, idPruebaEvaluacion, denominacion, puntaje, fechaRegistro
        )
        SELECT
            sr.id,
            NULL,
            v_prueba_ep,
            sr.descripcion,
            CASE WHEN asig.dni IN ('90000102', '02848390') THEN 1.000 ELSE 2.000 END,
            v_fecha_ini + INTERVAL '2 hours 30 minutes'
        FROM app.SubRubro sr
        JOIN app.Rubro r ON r.id = sr.idRubro
        WHERE r.idTablaCalificacion = asig.idTablaCalificacion AND r.numero = 5 AND sr.orden = 2;

        -- Ajustes de puntaje (2 casos: mérito en 90000048 y detalle de prueba en 90000042)
        IF asig.dni = '90000048' THEN
            SELECT em.id INTO v_em_ajuste
            FROM app.EvaluacionMerito em
            JOIN app.PresentacionMerito pm ON pm.id = em.idPresentacionM
            JOIN app.Item it ON it.id = pm.idItem
            JOIN app.SubRubro sr ON sr.id = it.idSubRubro
            JOIN app.Rubro r ON r.id = sr.idRubro
            WHERE em.idEvaluacionLegajo = v_eval_id AND r.numero = 4
            LIMIT 1;

            INSERT INTO app.AjustePuntaje (
                idEvalMerito, puntajeAnterior, puntajeNuevo, justificacion, fechaHora
            )
            VALUES (
                v_em_ajuste,
                5.000,
                5.800,
                'Recalificación tras verificación del informe departamental y actas firmadas.',
                v_fecha_ini + INTERVAL '3 hours'
            );
        END IF;

        IF asig.dni = '90000042' THEN
            SELECT d.id INTO v_det_ajuste
            FROM app.PruebaEvaluacionDetalle d
            WHERE d.idPruebaEvaluacion = v_prueba_cm
              AND d.denominacion = 'Uso apropiado de recursos didácticos'
            LIMIT 1;

            INSERT INTO app.AjustePuntaje (
                idEPruebaDetalle, puntajeAnterior, puntajeNuevo, justificacion, fechaHora
            )
            VALUES (
                v_det_ajuste,
                0.700,
                1.000,
                'Corrección de consenso del jurado respecto al material didáctico empleado.',
                v_fecha_ini + INTERVAL '3 hours'
            );

            UPDATE app.EvaluacionPrueba
            SET puntajeTotal = (SELECT sum(puntaje) FROM app.PruebaEvaluacionDetalle WHERE idPruebaEvaluacion = v_prueba_cm)
            WHERE id = v_prueba_cm;
        END IF;

        -- Consolidar los 11 rubros mediante la función oficial app.resultado_rubro()
        v_rubros := '[]'::JSONB;
        v_total := 0;
        FOR v_rubro IN
            SELECT numero
            FROM app.Rubro
            WHERE idTablaCalificacion = asig.idTablaCalificacion
            ORDER BY numero
        LOOP
            v_parte := app.resultado_rubro(v_eval_id, v_rubro.numero);
            v_total := v_total + (v_parte->>'puntaje')::NUMERIC;
            v_rubros := v_rubros || jsonb_build_array(v_parte);
        END LOOP;
        v_total := trunc(v_total, 3);
        v_cumple := v_total >= 55;
        v_estado := CASE WHEN asig.dni = '90000048' THEN '2' ELSE '1' END;

        v_reco := CASE
            WHEN NOT v_cumple AND asig.tipoProceso THEN 'No alcanza el puntaje mínimo reglamentario (55 puntos) para promoción docente.'
            WHEN NOT v_cumple AND NOT asig.tipoProceso THEN 'No alcanza el puntaje mínimo reglamentario (55 puntos) para ratificación docente.'
            WHEN asig.dni = '02766938' THEN 'Ganador de concurso interno de promoción a Profesor Principal por orden de mérito (' || v_total || ' pts).'
            WHEN asig.dni = '46092181' THEN 'Ganador de concurso interno de promoción a Profesor Asociado por orden de mérito (' || v_total || ' pts).'
            ELSE 'Aprobado con ' || v_total || ' puntos; se recomienda su ratificación en la categoría correspondiente.'
        END;

        UPDATE app.EvaluacionLegajo
        SET fechaConclusion = v_fecha_fin,
            estado = v_estado,
            puntajeTotal = v_total,
            cumpleMinimo = v_cumple,
            puntajePorRubro = v_rubros,
            recomendacion = v_reco
        WHERE id = v_eval_id;

        v_contenido := jsonb_build_object(
            'evaluacion', (SELECT to_jsonb(e) FROM app.EvaluacionLegajo e WHERE e.id = v_eval_id),
            'resultado', jsonb_build_object(
                'idEvaluacion', v_eval_id,
                'puntajeTotal', v_total,
                'cumpleMinimo', v_cumple,
                'pendientes', 0,
                'rubros', v_rubros
            ),
            'recomendacion', v_reco,
            'observaciones', CASE
                WHEN asig.dni IN ('90000042', '09432202') THEN 'Observación documental subsanada dentro del plazo reglamentario.'
                ELSE ''
            END,
            'meritos', COALESCE((SELECT jsonb_agg(to_jsonb(em) ORDER BY em.id) FROM app.EvaluacionMerito em WHERE em.idEvaluacionLegajo = v_eval_id), '[]'::JSONB),
            'pruebas', COALESCE((
                SELECT jsonb_agg(
                    to_jsonb(ep) || jsonb_build_object(
                        'detalles',
                        COALESCE((SELECT jsonb_agg(to_jsonb(d) ORDER BY d.id) FROM app.PruebaEvaluacionDetalle d WHERE d.idPruebaEvaluacion = ep.id), '[]'::JSONB)
                    ) ORDER BY ep.id
                )
                FROM app.EvaluacionPrueba ep
                WHERE ep.idEvaluacionLegajo = v_eval_id
            ), '[]'::JSONB)
        );

        INSERT INTO app.InformeEvaluacion (
            idEvaluacionLegajo, numero, version, fechaEmision,
            contenido, estadoPublicacion, fechaPublicacion
        )
        VALUES (
            v_eval_id,
            v_num_inf,
            1,
            v_fecha_fin,
            v_contenido,
            TRUE,
            v_fecha_fin + INTERVAL '1 day'
        )
        RETURNING id INTO v_inf_id;

        -- Reclamo formal sobre el informe de 90000048
        IF asig.dni = '90000048' THEN
            INSERT INTO app.ReclamoEvaluacion (
                idInformeEvaluacion, argumento, evidencias, fechaReclamo
            )
            VALUES (
                v_inf_id,
                'Se solicita reconsideración de 0.200 puntos restantes en el informe departamental según actas de sesión.',
                '{"rutaEvidencia1":"documentos/reclamo_90000048_evidencia1.pdf"}'::JSONB,
                v_fecha_fin + INTERVAL '1 day 6 hours'
            );
        END IF;
    END LOOP;

    -- Validar todas las reglas inter-tabla del backend
    PERFORM app.comprobar_reglas_implementacion();
END $$;

DO $$
DECLARE
    v_pres INTEGER;
    v_val INTEGER;
    v_obs INTEGER;
    v_sub INTEGER;
    v_eval INTEGER;
    v_em INTEGER;
    v_ep INTEGER;
    v_det INTEGER;
    v_aj INTEGER;
    v_inf INTEGER;
    v_rec INTEGER;
BEGIN
    SELECT count(*) INTO v_pres FROM app.PresentacionMerito;
    SELECT count(*) INTO v_val FROM app.ValidacionDocumento;
    SELECT count(*) INTO v_obs FROM app.ObservacionDocumental;
    SELECT count(*) INTO v_sub FROM app.Subsanacion;
    SELECT count(*) INTO v_eval FROM app.EvaluacionLegajo;
    SELECT count(*) INTO v_em FROM app.EvaluacionMerito;
    SELECT count(*) INTO v_ep FROM app.EvaluacionPrueba;
    SELECT count(*) INTO v_det FROM app.PruebaEvaluacionDetalle;
    SELECT count(*) INTO v_aj FROM app.AjustePuntaje;
    SELECT count(*) INTO v_inf FROM app.InformeEvaluacion;
    SELECT count(*) INTO v_rec FROM app.ReclamoEvaluacion;

    IF v_pres < 110 OR v_val < 110 OR v_obs < 2 OR v_sub < 2
       OR v_eval < 12 OR v_em < 110 OR v_ep < 24 OR v_det < 60
       OR v_aj < 2 OR v_inf < 12 OR v_rec < 1 THEN
        RAISE EXCEPTION 'Conteos incompletos en Parte 3 (pres=%, val=%, obs=%, sub=%, eval=%, em=%, ep=%, det=%, aj=%, inf=%, rec=%).',
            v_pres, v_val, v_obs, v_sub, v_eval, v_em, v_ep, v_det, v_aj, v_inf, v_rec;
    END IF;
END $$;

COMMIT;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Neon (High) | Fecha: 2026-11-25 09:24:00-05:00
