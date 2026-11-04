-- Datos de catálogo necesarios para arrancar.
-- OJO: el reparto de permisos por rol es PROVISIONAL ("Definir permisos por actor y asignación"
-- sigue pendiente en el tablero del proyecto): confirmarlo con el equipo.

INSERT INTO Rol (nombre) VALUES ('Docente'), ('Comisión de Evaluación'), ('Administrador');

INSERT INTO Permiso (codigo, descripcion) VALUES
    ('usuarios.administrar',      'Administrar usuarios y asignar roles'),
    ('tabla.configurar',          'Configurar la Tabla de Calificaciones'),
    ('convocatorias.administrar', 'Administrar procesos de evaluación'),
    ('actividad.consultar',       'Consultar el registro de actividad'),
    ('legajo.gestionar',          'Gestionar y presentar el propio legajo'),
    ('resultados.consultar',      'Consultar los propios resultados de evaluación'),
    ('legajos.consultar',         'Consultar legajos asignados a la comisión'),
    ('documentos.validar',        'Validar documentación'),
    ('legajo.calificar',          'Calificar legajos'),
    ('informes.generar',          'Generar informes y registrar recomendaciones');

INSERT INTO RolPermiso (rol_id, permiso_id)
SELECT r.id, p.id
FROM (VALUES
    ('Administrador',          'usuarios.administrar'),
    ('Administrador',          'tabla.configurar'),
    ('Administrador',          'convocatorias.administrar'),
    ('Administrador',          'actividad.consultar'),
    ('Docente',                'legajo.gestionar'),
    ('Docente',                'resultados.consultar'),
    ('Comisión de Evaluación', 'legajos.consultar'),
    ('Comisión de Evaluación', 'documentos.validar'),
    ('Comisión de Evaluación', 'legajo.calificar'),
    ('Comisión de Evaluación', 'informes.generar'),
    ('Comisión de Evaluación', 'actividad.consultar')
) AS m(rol, permiso)
JOIN Rol r ON r.nombre = m.rol
JOIN Permiso p ON p.codigo = m.permiso;

INSERT INTO Facultad (codigo, nombre) VALUES ('FII', 'Ingeniería Industrial');

INSERT INTO DepartamentoAcademico (nombre, facultad_id)
SELECT 'Ingeniería Informática', id FROM Facultad WHERE codigo = 'FII';

-- Tabla vigente de la demo del frontend (Reglamento UNP 2016) con sus once rubros (suman 100)
INSERT INTO TablaCalificaciones (version, vigencia_desde, vigencia_hasta, puntaje_minimo, estado)
VALUES ('Reglamento UNP 2016', '2016-01-01', '2026-12-31', 55, 'Vigente');

INSERT INTO Rubro (tabla_id, numero, nombre, puntaje_maximo)
SELECT t.id, v.numero, v.nombre, v.maximo
FROM TablaCalificaciones t,
     (VALUES
        (1,  'Grados y títulos', 25),
        (2,  'Actualizaciones y capacitaciones', 10),
        (3,  'Trabajos de investigación', 10),
        (4,  'Informes del Departamento Académico', 6),
        (5,  'Clase magistral y entrevista', 10),
        (6,  'Cargos directivos o apoyo administrativo', 7),
        (7,  'Materiales de enseñanza', 3),
        (8,  'Idiomas', 6),
        (9,  'Asesoría a alumnos', 9),
        (10, 'Evaluación de los alumnos', 8),
        (11, 'Responsabilidad social universitaria', 6)
     ) AS v(numero, nombre, maximo)
WHERE t.version = 'Reglamento UNP 2016';
