-- =============================================================================
-- Grupo: ASIGNACIÓN (Completo — 6 tablas)
-- Orden de ejecución: 01 -> 02 -> 03 -> 04 -> 05 -> 06
-- Tablas incluidas:
--   - Facultad (14 facultades UNP)
--   - Convocatoria (3 históricas cerradas)
--   - ComisionEvaluadora (9 cerradas)
--   - MiembroComision (43 históricos)
--   - Postulacion (12 históricas cerradas)
--   - AsignacionComision (12 históricas)
-- Nota: no se precargan convocatorias abiertas 2026 para permitir crear los
--       concursos nuevos desde cero durante la demostración en vivo.
-- Fuente de verdad de facultades: backend/database/Datos/2_facultades.sql
-- Requisitos previos: haber ejecutado 01_grupo_tabla_calificaciones.sql (o
--   migraciones del backend), 02_grupo_docente.sql y 03_grupo_seguridad_y_accesos.sql.
-- Ejecución idempotente mediante claves naturales.
-- =============================================================================

BEGIN;

-- 1. Facultades (14)
INSERT INTO app.Facultad (codigoFacultad, nombre) VALUES
    ('001', 'Facultad de Agronomía'),
    ('002', 'Facultad de Arquitectura y Urbanismo'),
    ('003', 'Facultad de Ciencias Administrativas'),
    ('004', 'Facultad de Ciencias Contables y Financieras'),
    ('005', 'Facultad de Ciencias'),
    ('006', 'Facultad de Ciencias de la Salud'),
    ('007', 'Facultad de Ciencias Sociales y Educación'),
    ('008', 'Facultad de Derecho y Ciencias Políticas'),
    ('009', 'Facultad de Economía'),
    ('010', 'Facultad de Ingeniería Civil'),
    ('011', 'Facultad de Ingeniería Industrial'),
    ('012', 'Facultad de Ingeniería de Minas'),
    ('013', 'Facultad de Ingeniería Pesquera'),
    ('014', 'Facultad de Zootecnia')
ON CONFLICT (nombre) DO NOTHING;

-- 2. Convocatorias (3 históricas cerradas en FII y FCCF)
INSERT INTO app.Convocatoria (
    idFacultad, idTablaCalificacion, tipoProceso, numResolucion,
    fechaApertura, fechaCierre, estado
)
SELECT
    f.id,
    t.id,
    datos.tipo_proceso,
    datos.num_resolucion,
    datos.fecha_apertura,
    datos.fecha_cierre,
    datos.estado
FROM (VALUES
    ('Facultad de Ingeniería Industrial', FALSE, 'R.C.F. N° 118-2025-FII-UNP', TIMESTAMPTZ '2025-05-05 08:00:00-05', TIMESTAMPTZ '2025-07-31 18:00:00-05', '1'),
    ('Facultad de Ciencias Contables y Financieras', FALSE, 'R.C.F. N° 094-2025-FCCF-UNP', TIMESTAMPTZ '2025-05-12 08:00:00-05', TIMESTAMPTZ '2025-08-15 18:00:00-05', '1'),
    ('Facultad de Ciencias Contables y Financieras', TRUE, 'R.R. N° 214-2026-UNP', TIMESTAMPTZ '2026-05-04 08:00:00-05', TIMESTAMPTZ '2026-07-31 18:00:00-05', '1')
) AS datos(facultad, tipo_proceso, num_resolucion, fecha_apertura, fecha_cierre, estado)
JOIN app.Facultad f ON f.nombre = datos.facultad
JOIN app.TablaCalificaciones t ON t.resolucion = 'Resolución Nº 218-CU 2015' AND t.version = 1
WHERE NOT EXISTS (
    SELECT 1 FROM app.Convocatoria c WHERE c.numResolucion = datos.num_resolucion
);

-- 3. Comisiones Evaluadoras (9 cerradas)
INSERT INTO app.ComisionEvaluadora (idConvocatoria, idDepartamento, fechaInstalacion)
SELECT c.id, d.id, datos.fecha_instalacion
FROM (VALUES
    -- Cerradas
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Informática', DATE '2025-05-09'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Industrial', DATE '2025-05-09'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Agroindustria e Industrias Alimentarias', DATE '2025-05-09'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad General', DATE '2025-05-16'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad Aplicada', DATE '2025-05-16'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', DATE '2025-05-16'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad General', DATE '2026-05-08'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad Aplicada', DATE '2026-05-08'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', DATE '2026-05-08')
) AS datos(num_resolucion, departamento, fecha_instalacion)
JOIN app.Convocatoria c ON c.numResolucion = datos.num_resolucion
JOIN app.DepartamentoAcademico d ON d.nombre = datos.departamento
WHERE NOT EXISTS (
    SELECT 1 FROM app.ComisionEvaluadora ce
    WHERE ce.idConvocatoria = c.id AND ce.idDepartamento = d.id
);

-- 4. Miembros de Comisión (43 históricos cerrados)
INSERT INTO app.MiembroComision (
    idComision, idUsuario, cargo, fechaIncorporacion, fechaTermino
)
SELECT
    ce.id,
    u.id,
    datos.cargo,
    datos.fecha_incorporacion,
    datos.fecha_termino
FROM (VALUES
    -- R.C.F. N° 118-2025-FII-UNP :: DAIINFO
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Informática', 'eval.jcalderonr', 'Presidente', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Informática', 'eval.rcorream', 'Director de Departamento Académico', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Informática', 'eval.pcriollog', 'Profesor de la Especialidad (Titular)', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Informática', 'eval.fcruzv', 'Profesor de la Especialidad (Suplente)', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Informática', 'eval.jchavezu', 'Representante del Consejo Universitario', DATE '2025-05-09', DATE '2025-07-31'),
    -- R.C.F. N° 118-2025-FII-UNP :: DAII
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Industrial', 'eval.jcalderonr', 'Presidente', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Industrial', 'eval.ocasanovaf', 'Director de Departamento Académico', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Industrial', 'eval.lcastillot', 'Profesor de la Especialidad (Titular)', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Industrial', 'eval.acastroc', 'Profesor de la Especialidad (Suplente)', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Ingeniería Industrial', 'eval.jchavezu', 'Representante del Consejo Universitario', DATE '2025-05-09', DATE '2025-07-31'),
    -- R.C.F. N° 118-2025-FII-UNP :: DAAIA
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Agroindustria e Industrias Alimentarias', 'eval.jcalderonr', 'Presidente', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Agroindustria e Industrias Alimentarias', 'eval.hmarqueza', 'Director de Departamento Académico', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Agroindustria e Industrias Alimentarias', 'eval.nmedinav', 'Profesor de la Especialidad (Titular)', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Agroindustria e Industrias Alimentarias', 'eval.wmirandaz', 'Profesor de la Especialidad (Suplente)', DATE '2025-05-09', DATE '2025-07-31'),
    ('R.C.F. N° 118-2025-FII-UNP', 'Departamento Académico de Agroindustria e Industrias Alimentarias', 'eval.jchavezu', 'Representante del Consejo Universitario', DATE '2025-05-09', DATE '2025-07-31'),
    -- R.C.F. N° 094-2025-FCCF-UNP :: DACG
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad General', 'eval.ecaceresf', 'Presidente', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad General', 'eval.jchavezu', 'Director de Departamento Académico', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad General', 'eval.bgarciap', 'Profesor de la Especialidad (Titular)', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad General', 'eval.oarellanoc', 'Profesor de la Especialidad (Suplente)', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad General', 'eval.jcalderonr', 'Representante del Consejo Universitario', DATE '2025-05-16', DATE '2025-08-15'),
    -- R.C.F. N° 094-2025-FCCF-UNP :: DACA
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.ecaceresf', 'Presidente', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.egarciap', 'Director de Departamento Académico', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.cneirac', 'Profesor de la Especialidad (Titular)', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.vulloquec', 'Profesor de la Especialidad (Suplente)', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.jcalderonr', 'Representante del Consejo Universitario', DATE '2025-05-16', DATE '2025-08-15'),
    -- R.C.F. N° 094-2025-FCCF-UNP :: DAFTA
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.ecaceresf', 'Presidente', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.lgarcesa', 'Director de Departamento Académico', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.rvilchezi', 'Profesor de la Especialidad (Titular)', DATE '2025-05-16', DATE '2025-08-15'),
    ('R.C.F. N° 094-2025-FCCF-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.jcalderonr', 'Representante del Consejo Universitario', DATE '2025-05-16', DATE '2025-08-15'),
    -- R.R. N° 214-2026-UNP :: DACG
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad General', 'eval.ecaceresf', 'Presidente', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad General', 'eval.jchavezu', 'Director de Departamento Académico', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad General', 'eval.bgarciap', 'Profesor de la Especialidad (Titular)', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad General', 'eval.oarellanoc', 'Profesor de la Especialidad (Suplente)', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad General', 'eval.jcalderonr', 'Representante del Consejo Universitario', DATE '2026-05-08', DATE '2026-07-31'),
    -- R.R. N° 214-2026-UNP :: DACA
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.ecaceresf', 'Presidente', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.egarciap', 'Director de Departamento Académico', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.cneirac', 'Profesor de la Especialidad (Titular)', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.vulloquec', 'Profesor de la Especialidad (Suplente)', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Contabilidad Aplicada', 'eval.jcalderonr', 'Representante del Consejo Universitario', DATE '2026-05-08', DATE '2026-07-31'),
    -- R.R. N° 214-2026-UNP :: DAFTA
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.ecaceresf', 'Presidente', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.lgarcesa', 'Director de Departamento Académico', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.rvilchezi', 'Profesor de la Especialidad (Titular)', DATE '2026-05-08', DATE '2026-07-31'),
    ('R.R. N° 214-2026-UNP', 'Departamento Académico de Finanzas, Tributación y Auditoría', 'eval.jcalderonr', 'Representante del Consejo Universitario', DATE '2026-05-08', DATE '2026-07-31')
) AS datos(num_resolucion, departamento, nombre_usuario, cargo, fecha_incorporacion, fecha_termino)
JOIN app.Convocatoria c ON c.numResolucion = datos.num_resolucion
JOIN app.DepartamentoAcademico d ON d.nombre = datos.departamento
JOIN app.ComisionEvaluadora ce ON ce.idConvocatoria = c.id AND ce.idDepartamento = d.id
JOIN app.Usuario u ON u.nombreUsuario = datos.nombre_usuario
ON CONFLICT (idComision, idUsuario, fechaIncorporacion) DO NOTHING;

-- 5. Postulaciones (12 históricas cerradas)
INSERT INTO app.Postulacion (
    idConvocatoria, idLegajo, fechaHora, estado, categoriaSolicitada
)
SELECT
    c.id,
    l.id,
    datos.fecha_hora,
    datos.estado,
    datos.categoria_solicitada::app.Categoria
FROM (VALUES
    -- Industrial Ratificación 2025 (Cerrada -> estado '1')
    ('R.C.F. N° 118-2025-FII-UNP', '90000033', TIMESTAMPTZ '2025-05-12 09:30:00-05', '1', NULL),
    ('R.C.F. N° 118-2025-FII-UNP', '90000042', TIMESTAMPTZ '2025-05-12 10:15:00-05', '1', NULL),
    ('R.C.F. N° 118-2025-FII-UNP', '90000048', TIMESTAMPTZ '2025-05-13 11:00:00-05', '1', NULL),
    ('R.C.F. N° 118-2025-FII-UNP', '90000102', TIMESTAMPTZ '2025-05-13 15:20:00-05', '1', NULL),
    ('R.C.F. N° 118-2025-FII-UNP', '90000111', TIMESTAMPTZ '2025-05-14 09:45:00-05', '1', NULL),
    ('R.C.F. N° 118-2025-FII-UNP', '90000001', TIMESTAMPTZ '2025-05-14 16:10:00-05', '1', NULL),
    -- Contabilidad Ratificación 2025 (Cerrada -> estado '1')
    ('R.C.F. N° 094-2025-FCCF-UNP', '02820794', TIMESTAMPTZ '2025-05-19 09:00:00-05', '1', NULL),
    ('R.C.F. N° 094-2025-FCCF-UNP', '09432202', TIMESTAMPTZ '2025-05-19 11:30:00-05', '1', NULL),
    ('R.C.F. N° 094-2025-FCCF-UNP', '02685418', TIMESTAMPTZ '2025-05-20 10:00:00-05', '1', NULL),
    -- Contabilidad Promoción 2026 (Cerrada -> estado '1')
    ('R.R. N° 214-2026-UNP', '46092181', TIMESTAMPTZ '2026-05-11 09:15:00-05', '1', 'ASOCIADO'),
    ('R.R. N° 214-2026-UNP', '02766938', TIMESTAMPTZ '2026-05-11 10:40:00-05', '1', 'PRINCIPAL'),
    ('R.R. N° 214-2026-UNP', '02848390', TIMESTAMPTZ '2026-05-12 14:20:00-05', '1', 'ASOCIADO')
) AS datos(num_resolucion, dni, fecha_hora, estado, categoria_solicitada)
JOIN app.Convocatoria c ON c.numResolucion = datos.num_resolucion
JOIN app.Docente doc ON doc.dni = datos.dni
JOIN app.Legajo l ON l.idDocente = doc.id
ON CONFLICT (idConvocatoria, idLegajo) DO NOTHING;

-- 6. Asignación de Comisiones (12 históricas)
INSERT INTO app.AsignacionComision (idPostulacion, idComision, fecha)
SELECT
    p.id,
    ce.id,
    datos.fecha_asignacion
FROM (VALUES
    -- Cerradas
    ('R.C.F. N° 118-2025-FII-UNP', '90000033', DATE '2025-05-16'),
    ('R.C.F. N° 118-2025-FII-UNP', '90000042', DATE '2025-05-16'),
    ('R.C.F. N° 118-2025-FII-UNP', '90000048', DATE '2025-05-16'),
    ('R.C.F. N° 118-2025-FII-UNP', '90000102', DATE '2025-05-16'),
    ('R.C.F. N° 118-2025-FII-UNP', '90000111', DATE '2025-05-16'),
    ('R.C.F. N° 118-2025-FII-UNP', '90000001', DATE '2025-05-16'),
    ('R.C.F. N° 094-2025-FCCF-UNP', '02820794', DATE '2025-05-23'),
    ('R.C.F. N° 094-2025-FCCF-UNP', '09432202', DATE '2025-05-23'),
    ('R.C.F. N° 094-2025-FCCF-UNP', '02685418', DATE '2025-05-23'),
    ('R.R. N° 214-2026-UNP', '46092181', DATE '2026-05-15'),
    ('R.R. N° 214-2026-UNP', '02766938', DATE '2026-05-15'),
    ('R.R. N° 214-2026-UNP', '02848390', DATE '2026-05-15')
) AS datos(num_resolucion, dni, fecha_asignacion)
JOIN app.Convocatoria c ON c.numResolucion = datos.num_resolucion
JOIN app.Docente doc ON doc.dni = datos.dni
JOIN app.Legajo l ON l.idDocente = doc.id
JOIN app.Postulacion p ON p.idConvocatoria = c.id AND p.idLegajo = l.id
JOIN app.ComisionEvaluadora ce ON ce.idConvocatoria = c.id AND ce.idDepartamento = doc.idDepartamento
ON CONFLICT (idPostulacion, idComision) DO NOTHING;

DO $$
DECLARE
    v_fac INTEGER;
    v_conv INTEGER;
    v_com INTEGER;
    v_miembros INTEGER;
    v_post INTEGER;
    v_asig INTEGER;
    v_conflicto_interes INTEGER;
BEGIN
    SELECT count(*) INTO v_fac FROM app.Facultad;
    IF v_fac < 14 THEN
        RAISE EXCEPTION 'Catálogo incompleto en app.Facultad (encontradas: %).', v_fac;
    END IF;

    SELECT count(*) INTO v_conv FROM app.Convocatoria;
    IF v_conv < 3 THEN
        RAISE EXCEPTION 'Se esperaban al menos 3 convocatorias históricas (encontradas: %).', v_conv;
    END IF;

    SELECT count(*) INTO v_com FROM app.ComisionEvaluadora;
    IF v_com < 9 THEN
        RAISE EXCEPTION 'Se esperaban al menos 9 comisiones evaluadoras históricas (encontradas: %).', v_com;
    END IF;

    SELECT count(*) INTO v_miembros FROM app.MiembroComision;
    IF v_miembros < 43 THEN
        RAISE EXCEPTION 'Se esperaban al menos 43 membresías históricas de comisión (encontradas: %).', v_miembros;
    END IF;

    SELECT count(*) INTO v_post FROM app.Postulacion;
    IF v_post < 12 THEN
        RAISE EXCEPTION 'Se esperaban al menos 12 postulaciones históricas (encontradas: %).', v_post;
    END IF;

    SELECT count(*) INTO v_asig FROM app.AsignacionComision;
    IF v_asig < 12 THEN
        RAISE EXCEPTION 'Se esperaban al menos 12 asignaciones históricas a comisión (encontradas: %).', v_asig;
    END IF;

    SELECT count(*) INTO v_conflicto_interes
    FROM app.AsignacionComision ac
    JOIN app.Postulacion p ON p.id = ac.idPostulacion
    JOIN app.Legajo l ON l.id = p.idLegajo
    JOIN app.MiembroComision mc ON mc.idComision = ac.idComision
    JOIN app.Usuario u ON u.id = mc.idUsuario
    WHERE u.idDocente = l.idDocente;
    IF v_conflicto_interes > 0 THEN
        RAISE EXCEPTION 'Se detectaron % asignaciones donde un miembro de comisión es el propio postulante.', v_conflicto_interes;
    END IF;
END $$;

COMMIT;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Neon (High) | Fecha: 2026-11-25 09:24:00-05:00
