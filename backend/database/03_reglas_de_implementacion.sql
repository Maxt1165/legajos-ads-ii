-- 03: funciones y triggers. Requiere 00, 01 y 02.
-- Sin transacciones propias: la transacción la administra el migrador. 

-- Inicialización técnica del mecanismo de validación; no son datos de prueba.
-- La tabla se crea en 01. Insertar la fila antes de instalar los triggers.
INSERT INTO app.ControlReglasImplementacion DEFAULT VALUES;

CREATE FUNCTION app.bloquear_reglas_implementacion() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, app, pg_temp AS $$
BEGIN
    UPDATE app.ControlReglasImplementacion SET marca = NOT marca WHERE id;
    RETURN NULL;
END;
$$;

-- Función invocable también manualmente. Ante el primer incumplimiento se
-- aborta la transacción completa.  
CREATE FUNCTION app.comprobar_reglas_implementacion() RETURNS void
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE
    problema TEXT;
BEGIN
    SELECT mensaje INTO problema FROM (
        SELECT 'Un docente no puede tener más de dos cuentas.' AS mensaje
        WHERE EXISTS (
            SELECT 1 FROM app.Usuario WHERE idDocente IS NOT NULL
            GROUP BY idDocente HAVING count(*) > 2
        )
        UNION ALL
        SELECT 'La fecha de auditoría debe estar dentro de su sesión.'
        WHERE EXISTS (
            SELECT 1 FROM app.Auditoria a JOIN app.SesionUsuario s
              ON (s.id, s.idUsuario) = (a.idSesionUsuario, a.idUsuario)
            WHERE a.fechaHora < s.iniciadaEn
               OR (s.cerradaEn IS NOT NULL AND a.fechaHora > s.cerradaEn)
        )
        UNION ALL
        SELECT 'La postulación debe registrarse dentro del período de convocatoria.'
        WHERE EXISTS (
            SELECT 1 FROM app.Postulacion p JOIN app.Convocatoria c ON c.id = p.idConvocatoria
            WHERE p.fechaHora < c.fechaApertura
               OR (c.fechaCierre IS NOT NULL AND p.fechaHora > c.fechaCierre)
        )
        UNION ALL
        SELECT 'La comisión y la postulación asignadas deben pertenecer a la misma convocatoria.'
        WHERE EXISTS (
            SELECT 1 FROM app.AsignacionComision a
            JOIN app.Postulacion p ON p.id = a.idPostulacion
            JOIN app.ComisionEvaluadora c ON c.id = a.idComision
            WHERE p.idConvocatoria <> c.idConvocatoria
        )
        UNION ALL
        SELECT 'El departamento de la comisión debe pertenecer a la facultad de la convocatoria.'
        WHERE EXISTS (
            SELECT 1 FROM app.ComisionEvaluadora c
            JOIN app.DepartamentoAcademico d ON d.id = c.idDepartamento
            JOIN app.Convocatoria v ON v.id = c.idConvocatoria
            WHERE d.idFacultad <> v.idFacultad
        )
        UNION ALL
        SELECT 'El mérito presentado debe pertenecer al legajo de la postulación.'
        WHERE EXISTS (
            SELECT 1 FROM app.PresentacionMerito m
            JOIN app.RegistroMerito r ON r.id = m.idRegistroMerito
            JOIN app.Postulacion p ON p.id = m.idPostulacion
            WHERE r.idLegajo <> p.idLegajo
        )
        UNION ALL
        SELECT 'El mérito evaluado debe pertenecer a la postulación de la evaluación.'
        WHERE EXISTS (
            SELECT 1 FROM app.EvaluacionMerito m
            JOIN app.PresentacionMerito p ON p.id = m.idPresentacionM
            JOIN app.EvaluacionLegajo e ON e.id = m.idEvaluacionLegajo
            JOIN app.AsignacionComision a ON a.id = e.idComisionAsignada
            WHERE p.idPostulacion <> a.idPostulacion
        )
        UNION ALL
        SELECT 'El plazo de observación requiere una validación resuelta y no puede precederla.'
        WHERE EXISTS (
            SELECT 1 FROM app.ObservacionDocumental o
            JOIN app.ValidacionDocumento v ON v.id = o.idValidacion
            WHERE o.fechaLimite IS NOT NULL
              AND (v.fechaHora IS NULL OR o.fechaLimite < v.fechaHora)
        )
        UNION ALL
        SELECT 'La subsanación debe aportar una versión del mismo mérito observado.'
        WHERE EXISTS (
            SELECT 1 FROM app.Subsanacion s
            JOIN app.VersionDocumento d ON d.id = s.idVersionDocumento
            JOIN app.ObservacionDocumental o ON o.id = s.idObservacionDocumental
            JOIN app.ValidacionDocumento v ON v.id = o.idValidacion
            JOIN app.PresentacionMerito p ON p.id = v.idPresentacionM
            WHERE d.idRegistroMerito <> p.idRegistroMerito
        )
        UNION ALL
        SELECT 'La subsanación requiere validación resuelta y debe respetar sus fechas y plazo.'
        WHERE EXISTS (
            SELECT 1 FROM app.Subsanacion s
            JOIN app.ObservacionDocumental o ON o.id = s.idObservacionDocumental
            JOIN app.ValidacionDocumento v ON v.id = o.idValidacion
            JOIN app.VersionDocumento d ON d.id = s.idVersionDocumento
            WHERE v.fechaHora IS NULL OR s.fechaHoraPresentacion < v.fechaHora
               OR s.fechaHoraPresentacion < d.fechaHoraRegistro
               OR (o.fechaLimite IS NOT NULL AND s.fechaHoraPresentacion > o.fechaLimite)
        )
    ) AS infracciones LIMIT 1;
    IF problema IS NOT NULL THEN
        RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = problema;
    END IF;
END;
$$;

CREATE FUNCTION app.validar_reglas_implementacion() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
BEGIN
    PERFORM app.comprobar_reglas_implementacion();
    RETURN NULL;
END;
$$;

-- Los triggers de padre evitan invalidar registros ya existentes. Se incluye
-- TRUNCATE en el bloqueo; las FK existentes impiden truncados incompatibles.
DO $$
DECLARE tabla TEXT;
BEGIN
    FOREACH tabla IN ARRAY ARRAY[
        'usuario', 'sesionusuario', 'auditoria', 'convocatoria', 'postulacion',
        'departamentoacademico', 'comisionevaluadora', 'asignacioncomision',
        'registromerito', 'versiondocumento', 'presentacionmerito',
        'evaluacionlegajo', 'evaluacionmerito', 'reclamoevaluacion', 'evaluacionprueba',
        'pruebaevaluaciondetalle', 'ajustepuntaje', 'validaciondocumento',
        'observaciondocumental', 'subsanacion'
    ] LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_bloquear_reglas BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON app.%I '
            'FOR EACH STATEMENT EXECUTE FUNCTION app.bloquear_reglas_implementacion()', tabla);
        EXECUTE format(
            'CREATE CONSTRAINT TRIGGER ct_validar_reglas AFTER INSERT OR UPDATE OR DELETE ON app.%I '
            'DEFERRABLE INITIALLY DEFERRED FOR EACH ROW '
            'EXECUTE FUNCTION app.validar_reglas_implementacion()', tabla);
    END LOOP;
END;
$$;

-- AJUSTES ATÓMICOS
-- El historial se conserva: para corregir un ajuste se inserta otro ajuste.
CREATE FUNCTION app.aplicar_ajuste_puntaje() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE vigente NUMERIC;
BEGIN
    IF TG_OP <> 'INSERT' THEN
        RAISE EXCEPTION 'El historial de ajustes no admite modificaciones ni eliminaciones.';
    END IF;
    IF (NEW.idEvalMerito IS NULL) = (NEW.idEPruebaDetalle IS NULL) THEN
        RAISE EXCEPTION 'El ajuste debe referenciar exclusivamente un mérito o un detalle de prueba.';
    END IF;
    IF NEW.idEvalMerito IS NOT NULL THEN
        SELECT puntajeAsignado INTO vigente FROM app.EvaluacionMerito
        WHERE id = NEW.idEvalMerito FOR UPDATE;
    ELSE
        SELECT puntaje INTO vigente FROM app.PruebaEvaluacionDetalle
        WHERE id = NEW.idEPruebaDetalle FOR UPDATE;
    END IF;
    IF NOT FOUND OR vigente IS NULL THEN
        RAISE EXCEPTION 'No existe un resultado con puntaje definido para ajustar.';
    END IF;
    IF NEW.puntajeAnterior IS DISTINCT FROM vigente THEN
        RAISE EXCEPTION 'Puntaje anterior incorrecto: vigente %, recibido %.', vigente, NEW.puntajeAnterior;
    END IF;
    IF NEW.idEvalMerito IS NOT NULL THEN
        UPDATE app.EvaluacionMerito SET puntajeAsignado = NEW.puntajeNuevo WHERE id = NEW.idEvalMerito;
    ELSE
        UPDATE app.PruebaEvaluacionDetalle SET puntaje = NEW.puntajeNuevo WHERE id = NEW.idEPruebaDetalle;
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_aplicar_ajuste BEFORE INSERT OR UPDATE OR DELETE ON app.AjustePuntaje
FOR EACH ROW EXECUTE FUNCTION app.aplicar_ajuste_puntaje();
-- Esta regla no recalcula totales ni prohíbe todas las actualizaciones directas
-- de resultados. La aplicación debe usar AjustePuntaje para las correcciones;
-- falta definir permisos por rol y fórmulas antes de cerrar ese flujo completo.

-- AUDITORÍA DE DECISIONES DOCUMENTALES
-- La aplicación debe proporcionar el usuario y la sesión autenticados dentro
-- de LA MISMA transacción. No deben aceptarse estos valores del cliente final
-- sin verificarlos en el servidor de la aplicación.
CREATE FUNCTION app.auditar_validacion_documento() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE
    usuario_id INT;
    sesion_id BIGINT;
BEGIN
    IF (NEW.decision, NEW.fechaHora, NEW.idPresentacionM)
       IS NOT DISTINCT FROM (OLD.decision, OLD.fechaHora, OLD.idPresentacionM) THEN
        RETURN NEW;
    END IF;
    usuario_id := NULLIF(current_setting('legajos.id_usuario', TRUE), '')::INT;
    sesion_id := NULLIF(current_setting('legajos.id_sesion', TRUE), '')::BIGINT;
    IF usuario_id IS NULL OR sesion_id IS NULL THEN
        RAISE EXCEPTION 'Para modificar una validación, configure legajos.id_usuario y legajos.id_sesion con SET LOCAL.';
    END IF;
    INSERT INTO app.Auditoria (idUsuario, idSesionUsuario, accion, fechaHora, antes, despues)
    VALUES (usuario_id, sesion_id, 'ACTUALIZAR_VALIDACION_DOCUMENTO',
            date_trunc('milliseconds', clock_timestamp()), to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_auditar_validacion AFTER UPDATE ON app.ValidacionDocumento
FOR EACH ROW EXECUTE FUNCTION app.auditar_validacion_documento();

SELECT app.comprobar_reglas_implementacion();

-- Referencias de implementación:
-- https://www.postgresql.org/docs/18/sql-createtrigger.html
-- https://www.postgresql.org/docs/18/applevel-consistency.html

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-21 21:19:02-05:00
