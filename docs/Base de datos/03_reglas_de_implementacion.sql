-- Ejecutar UNA VEZ, después de 01_creacion_base_datos.sql y 02_indices.sql:
-- psql -U postgres -d legajos -f 03_reglas_de_implementacion.sql
-- Si existen datos incompatibles, la instalación se revierte completa.
\set ON_ERROR_STOP on
\encoding UTF8
\connect legajos

BEGIN;
SET LOCAL search_path TO public;

-- ALCANCE Y DECISIONES
-- 1. Las reglas entre tablas se revisan al COMMIT. Esto permite modificar
--    padre e hijos juntos mediante BEGIN ... COMMIT. También se puede usar
--    SET CONSTRAINTS ALL IMMEDIATE para comprobar antes de confirmar.
-- 2. Se comprueban tanto inserciones como cambios posteriores en los padres.
-- 3. Para esta implementación académica se serializan las escrituras y se
--    revisan las tablas completas. Es conservador y puede resultar costoso
--    con grandes volúmenes; entonces conviene validar solo las filas afectadas.
-- 4. Solo se impone el máximo de dos cuentas por docente. Los roles permitidos
--    quedan pendientes: el modelo no establece códigos estables para esos roles.
-- 5. No se interpreta TRUE/FALSE de tipoProceso ni modoAcumulacion sin definición.
--    Por tanto, no se automatizan categoría por proceso ni fórmulas de puntaje.
-- 6. No se fuerza cantidadAcreditada <= cantidadDeclarada: el documento condiciona
--    esa regla a confirmar que la cantidad declarada sea un máximo.
-- 7. Tampoco se imponen exclusividad histórica de membresías, continuidad de
--    calendarios, unicidad de ítems por prueba ni observaciones solo por rechazo:
--    son condiciones opcionales o requieren definir límites temporales.
-- 8. La tabla aplicable requiere una nueva asociación con Convocatoria o
--    EvaluacionLegajo. Este script no inventa esa relación ni recalcula totales.
-- 9. Publicación ya está cubierta por los CHECK de InformeEvaluacion en 01.
-- 10. Subsanacion no puede compararse con la fecha de creación de la observación
--     porque no existe ese atributo. Se usa como límite inferior la validación.
--     No se exige una versión posterior: el modelo solo exige el mismo mérito.

-- FK compuesta: la versión presentada debe pertenecer al mérito declarado.
ALTER TABLE VersionDocumento
    ADD CONSTRAINT uq_versiondocumento_id_merito UNIQUE (id, idRegistroMerito);
ALTER TABLE PresentacionMerito
    ADD CONSTRAINT fk_presentacion_version_merito
    FOREIGN KEY (idVersionDoc, idRegistroMerito)
    REFERENCES VersionDocumento (id, idRegistroMerito)
    DEFERRABLE INITIALLY DEFERRED;

-- Infraestructura interna, fuera de las tablas del modelo. La actualización
-- real de esta fila serializa escritores, incluso con REPEATABLE READ (que
-- puede requerir reintentar la transacción ante SQLSTATE 40001).
CREATE TABLE ControlReglasImplementacion (
    id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
    marca BOOLEAN NOT NULL DEFAULT FALSE
);
INSERT INTO ControlReglasImplementacion DEFAULT VALUES;
REVOKE ALL ON ControlReglasImplementacion FROM PUBLIC;

CREATE FUNCTION bloquear_reglas_implementacion() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
BEGIN
    UPDATE public.ControlReglasImplementacion SET marca = NOT marca WHERE id;
    RETURN NULL;
END;
$$;

-- Función invocable también manualmente. Ante el primer incumplimiento se
-- aborta la transacción completa. Las FK y CHECK del script 01 siguen vigentes.
CREATE FUNCTION comprobar_reglas_implementacion() RETURNS void
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE
    problema TEXT;
BEGIN
    SELECT mensaje INTO problema FROM (
        SELECT 'Un docente no puede tener más de dos cuentas.' AS mensaje
        WHERE EXISTS (
            SELECT 1 FROM Usuario WHERE idDocente IS NOT NULL
            GROUP BY idDocente HAVING count(*) > 2
        )
        UNION ALL
        SELECT 'La fecha de auditoría debe estar dentro de su sesión.'
        WHERE EXISTS (
            SELECT 1 FROM Auditoria a JOIN SesionUsuario s
              ON (s.id, s.idUsuario) = (a.idSesionUsuario, a.idUsuario)
            WHERE a.fechaHora < s.iniciadaEn
               OR (s.cerradaEn IS NOT NULL AND a.fechaHora > s.cerradaEn)
        )
        UNION ALL
        SELECT 'La postulación debe registrarse dentro del período de convocatoria.'
        WHERE EXISTS (
            SELECT 1 FROM Postulacion p JOIN Convocatoria c ON c.id = p.idConvocatoria
            WHERE p.fechaHora < c.fechaApertura
               OR (c.fechaCierre IS NOT NULL AND p.fechaHora > c.fechaCierre)
        )
        UNION ALL
        SELECT 'La comisión y la postulación asignadas deben pertenecer a la misma convocatoria.'
        WHERE EXISTS (
            SELECT 1 FROM AsignacionComision a
            JOIN Postulacion p ON p.id = a.idPostulacion
            JOIN ComisionEvaluadora c ON c.id = a.idComision
            WHERE p.idConvocatoria <> c.idConvocatoria
        )
        UNION ALL
        SELECT 'El departamento de la comisión debe pertenecer a la facultad de la convocatoria.'
        WHERE EXISTS (
            SELECT 1 FROM ComisionEvaluadora c
            JOIN DepartamentoAcademico d ON d.id = c.idDepartamento
            JOIN Convocatoria v ON v.id = c.idConvocatoria
            WHERE d.idFacultad <> v.idFacultad
        )
        UNION ALL
        SELECT 'El mérito presentado debe pertenecer al legajo de la postulación.'
        WHERE EXISTS (
            SELECT 1 FROM PresentacionMerito m
            JOIN RegistroMerito r ON r.id = m.idRegistroMerito
            JOIN Postulacion p ON p.id = m.idPostulacion
            WHERE r.idLegajo <> p.idLegajo
        )
        UNION ALL
        SELECT 'El mérito evaluado debe pertenecer a la postulación de la evaluación.'
        WHERE EXISTS (
            SELECT 1 FROM EvaluacionMerito m
            JOIN PresentacionMerito p ON p.id = m.idPresentacionM
            JOIN EvaluacionLegajo e ON e.id = m.idEvaluacionLegajo
            JOIN AsignacionComision a ON a.id = e.idComisionAsignada
            WHERE p.idPostulacion <> a.idPostulacion
        )
        UNION ALL
        SELECT 'El plazo de observación requiere una validación resuelta y no puede precederla.'
        WHERE EXISTS (
            SELECT 1 FROM ObservacionDocumental o
            JOIN ValidacionDocumento v ON v.id = o.idValidacion
            WHERE o.fechaLimite IS NOT NULL
              AND (v.fechaHora IS NULL OR o.fechaLimite < v.fechaHora)
        )
        UNION ALL
        SELECT 'La subsanación debe aportar una versión del mismo mérito observado.'
        WHERE EXISTS (
            SELECT 1 FROM Subsanacion s
            JOIN VersionDocumento d ON d.id = s.idVersionDocumento
            JOIN ObservacionDocumental o ON o.id = s.idObservacionDocumental
            JOIN ValidacionDocumento v ON v.id = o.idValidacion
            JOIN PresentacionMerito p ON p.id = v.idPresentacionM
            WHERE d.idRegistroMerito <> p.idRegistroMerito
        )
        UNION ALL
        SELECT 'La subsanación requiere validación resuelta y debe respetar sus fechas y plazo.'
        WHERE EXISTS (
            SELECT 1 FROM Subsanacion s
            JOIN ObservacionDocumental o ON o.id = s.idObservacionDocumental
            JOIN ValidacionDocumento v ON v.id = o.idValidacion
            JOIN VersionDocumento d ON d.id = s.idVersionDocumento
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

CREATE FUNCTION validar_reglas_implementacion() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
BEGIN
    PERFORM comprobar_reglas_implementacion();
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
        'evaluacionlegajo', 'evaluacionmerito', 'evaluacionprueba',
        'pruebaevaluaciondetalle', 'ajustepuntaje', 'validaciondocumento',
        'observaciondocumental', 'subsanacion'
    ] LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_bloquear_reglas BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON %I '
            'FOR EACH STATEMENT EXECUTE FUNCTION bloquear_reglas_implementacion()', tabla);
        EXECUTE format(
            'CREATE CONSTRAINT TRIGGER ct_validar_reglas AFTER INSERT OR UPDATE OR DELETE ON %I '
            'DEFERRABLE INITIALLY DEFERRED FOR EACH ROW '
            'EXECUTE FUNCTION validar_reglas_implementacion()', tabla);
    END LOOP;
END;
$$;

-- AJUSTES ATÓMICOS
-- Insertar un ajuste bloquea el resultado, verifica el puntaje anterior y
-- actualiza el valor vigente dentro de la misma transacción. Si algo falla,
-- no se conserva ni el ajuste ni la modificación del resultado.
-- El historial se conserva: para corregir un ajuste se inserta otro ajuste.
CREATE FUNCTION aplicar_ajuste_puntaje() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE vigente NUMERIC;
BEGIN
    IF TG_OP <> 'INSERT' THEN
        RAISE EXCEPTION 'El historial de ajustes no admite modificaciones ni eliminaciones.';
    END IF;
    IF (NEW.idEvalMerito IS NULL) = (NEW.idEPruebaDetalle IS NULL) THEN
        RAISE EXCEPTION 'El ajuste debe referenciar exclusivamente un mérito o un detalle de prueba.';
    END IF;
    IF NEW.idEvalMerito IS NOT NULL THEN
        SELECT puntajeAsignado INTO vigente FROM EvaluacionMerito
        WHERE id = NEW.idEvalMerito FOR UPDATE;
    ELSE
        SELECT puntaje INTO vigente FROM PruebaEvaluacionDetalle
        WHERE id = NEW.idEPruebaDetalle FOR UPDATE;
    END IF;
    IF NOT FOUND OR vigente IS NULL THEN
        RAISE EXCEPTION 'No existe un resultado con puntaje definido para ajustar.';
    END IF;
    IF NEW.puntajeAnterior IS DISTINCT FROM vigente THEN
        RAISE EXCEPTION 'Puntaje anterior incorrecto: vigente %, recibido %.', vigente, NEW.puntajeAnterior;
    END IF;
    IF NEW.idEvalMerito IS NOT NULL THEN
        UPDATE EvaluacionMerito SET puntajeAsignado = NEW.puntajeNuevo WHERE id = NEW.idEvalMerito;
    ELSE
        UPDATE PruebaEvaluacionDetalle SET puntaje = NEW.puntajeNuevo WHERE id = NEW.idEPruebaDetalle;
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_aplicar_ajuste BEFORE INSERT OR UPDATE OR DELETE ON AjustePuntaje
FOR EACH ROW EXECUTE FUNCTION aplicar_ajuste_puntaje();
-- Esta regla no recalcula totales ni prohíbe todas las actualizaciones directas
-- de resultados. La aplicación debe usar AjustePuntaje para las correcciones;
-- falta definir permisos por rol y fórmulas antes de cerrar ese flujo completo.

-- AUDITORÍA DE DECISIONES DOCUMENTALES
-- La aplicación debe proporcionar el usuario y la sesión autenticados dentro
-- de LA MISMA transacción. No deben aceptarse estos valores del cliente final
-- sin verificarlos en el servidor de la aplicación.
-- BEGIN;
-- SET LOCAL legajos.id_usuario = '1';
-- SET LOCAL legajos.id_sesion = '1';
-- UPDATE ValidacionDocumento SET decision = TRUE, fechaHora = CURRENT_TIMESTAMP WHERE id = 1;
-- COMMIT;
-- Los IDs anteriores son ejemplos: deben existir y corresponder a la sesión.
CREATE FUNCTION auditar_validacion_documento() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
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
    INSERT INTO Auditoria (idUsuario, idSesionUsuario, accion, fechaHora, antes, despues)
    VALUES (usuario_id, sesion_id, 'ACTUALIZAR_VALIDACION_DOCUMENTO',
            date_trunc('milliseconds', clock_timestamp()), to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_auditar_validacion AFTER UPDATE ON ValidacionDocumento
FOR EACH ROW EXECUTE FUNCTION auditar_validacion_documento();

-- Comprueba también los datos anteriores a la instalación del script.
SELECT comprobar_reglas_implementacion();
COMMIT;

-- Referencias de implementación:
-- https://www.postgresql.org/docs/18/sql-createtrigger.html
-- https://www.postgresql.org/docs/18/applevel-consistency.html
