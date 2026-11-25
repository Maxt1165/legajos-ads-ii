-- =============================================================================
-- Grupo: DOCUMENTACIÓN (Partes 1, 2 y 3)
-- Orden de ejecución: 01 -> 02 -> 03 -> 04 -> 05 -> 06
-- Tablas incluidas aquí:
--   - tipoDocumento (7 tipos base)
--   - VersionDocumento (v1 para cada RegistroMerito + 2 versiones v2 de subsanación)
-- Tablas del grupo cargadas en 06_grupo_evaluacion.sql (dependen de PresentacionMerito):
--   - ValidacionDocumento, ObservacionDocumental, Subsanacion
-- Nota: la BD vigente utiliza la columna rutadocumento en app.VersionDocumento.
-- Requisitos previos: haber ejecutado 02_grupo_docente.sql.
-- Ejecución idempotente mediante claves naturales (nombre / idRegistroMerito, numeroVersion).
-- =============================================================================

BEGIN;

-- 1. Tipos de Documento (7 tipos base)
INSERT INTO app.tipoDocumento (nombre) VALUES
    ('Certificado'),
    ('Título Profesional'),
    ('Grado Académico'),
    ('Resolución'),
    ('Constancia'),
    ('Artículo Científico'),
    ('Libro / Capítulo')
ON CONFLICT (nombre) DO NOTHING;

-- 2. Versiones Documentales iniciales (v1 por cada RegistroMerito)
WITH meritos_numerados AS (
    SELECT
        rm.id AS id_merito,
        d.dni,
        rm.fechaMerito,
        row_number() OVER (PARTITION BY d.id ORDER BY rm.fechaMerito, rm.id) AS ord
    FROM app.RegistroMerito rm
    JOIN app.Legajo l ON l.id = rm.idLegajo
    JOIN app.Docente d ON d.id = l.idDocente
)
INSERT INTO app.VersionDocumento (
    idRegistroMerito, numeroVersion, nombreArchivo, fechaHoraRegistro, rutaDocumento
)
SELECT
    m.id_merito,
    1,
    'merito_' || m.dni || '_' || lpad(m.ord::TEXT, 2, '0') || '_v1.pdf',
    ((m.fechaMerito + INTERVAL '2 days') + TIME '10:00:00') AT TIME ZONE 'America/Lima',
    'documentos/merito_' || m.dni || '_' || lpad(m.ord::TEXT, 2, '0') || '_v1.pdf'
FROM meritos_numerados m
ON CONFLICT (idRegistroMerito, numeroVersion) DO NOTHING;

-- 3. Versiones Documentales corregidas (v2 para los 2 casos de subsanación 2025)
INSERT INTO app.VersionDocumento (
    idRegistroMerito, numeroVersion, nombreArchivo, fechaHoraRegistro, rutaDocumento
)
SELECT
    rm.id,
    2,
    datos.nombre_archivo,
    datos.fecha_registro,
    datos.ruta_documento
FROM (VALUES
    ('90000042', 'Certificado de diplomado universitario de especialización (120 horas)', 'merito_90000042_subsanado_v2.pdf', TIMESTAMPTZ '2025-05-20 11:00:00-05', 'documentos/merito_90000042_subsanado_v2.pdf'),
    ('09432202', 'Certificado de diplomado universitario de especialización (120 horas)', 'merito_09432202_subsanado_v2.pdf', TIMESTAMPTZ '2025-05-27 11:00:00-05', 'documentos/merito_09432202_subsanado_v2.pdf')
) AS datos(dni, descripcion_merito, nombre_archivo, fecha_registro, ruta_documento)
JOIN app.Docente d ON d.dni = datos.dni
JOIN app.Legajo l ON l.idDocente = d.id
JOIN app.RegistroMerito rm ON rm.idLegajo = l.id AND rm.descripcion = datos.descripcion_merito
ON CONFLICT (idRegistroMerito, numeroVersion) DO NOTHING;

DO $$
DECLARE
    v_tipos INTEGER;
    v_sin_version INTEGER;
    v_v2 INTEGER;
BEGIN
    SELECT count(*) INTO v_tipos
    FROM app.tipoDocumento
    WHERE nombre IN (
        'Certificado',
        'Título Profesional',
        'Grado Académico',
        'Resolución',
        'Constancia',
        'Artículo Científico',
        'Libro / Capítulo'
    );
    IF v_tipos <> 7 THEN
        RAISE EXCEPTION 'Catálogo incompleto en app.tipoDocumento: se esperaban 7 tipos base (encontrados: %).', v_tipos;
    END IF;

    SELECT count(*) INTO v_sin_version
    FROM app.RegistroMerito rm
    WHERE NOT EXISTS (
        SELECT 1
        FROM app.VersionDocumento vd
        WHERE vd.idRegistroMerito = rm.id AND vd.numeroVersion = 1
    );
    IF v_sin_version > 0 THEN
        RAISE EXCEPTION 'Existen % registros de mérito sin versión documental v1.', v_sin_version;
    END IF;

    SELECT count(*) INTO v_v2 FROM app.VersionDocumento WHERE numeroVersion = 2;
    IF v_v2 < 2 THEN
        RAISE EXCEPTION 'Se esperaban al menos 2 versiones v2 para subsanación (encontradas: %).', v_v2;
    END IF;
END $$;

COMMIT;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Neon (High) | Fecha: 2026-11-25 08:50:00-05:00
