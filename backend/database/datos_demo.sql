-- SOLO PARA DESARROLLO (no es una migración): ejecutar a mano una vez con psql o DBeaver.
-- Los nombres vienen de los escenarios de la demo del frontend.
-- ⚠ categoría, modalidad, régimen y fecha de nombramiento son VALORES DE RELLENO:
--    ajústalos con los datos reales del equipo antes de usarlos en una presentación.
SET search_path TO app;

INSERT INTO Docente (nombres_apellidos, categoria, modalidad, regimen_dedicacion, fecha_nombramiento, departamento_id)
SELECT v.nombre, 'Auxiliar', 'Ordinario', 'Tiempo completo', DATE '2020-01-01', d.id
FROM (VALUES
        ('Ana Torres Vásquez'),
        ('Elena García Flores'),
        ('Diego Castillo Pérez'),
        ('Luis Mendoza Ruiz')
     ) AS v(nombre),
     DepartamentoAcademico d
WHERE d.nombre = 'Ingeniería Informática';

-- Convocatoria de la demo (2026-II). La tabla "Reglamento UNP 2016" cubre su período.
INSERT INTO Convocatoria (codigo, facultad_id, tipo_proceso, fecha_apertura, fecha_cierre,
                          numero_resolucion_autorizacion, tabla_id)
SELECT '2026-II', f.id, 'Ratificación', DATE '2026-09-01', DATE '2026-10-30',
       'Resolución de convocatoria 2026-II', t.id
FROM Facultad f, TablaCalificaciones t
WHERE f.codigo = 'FII' AND t.version = 'Reglamento UNP 2016';
