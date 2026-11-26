-- =============================================================================
-- Grupo: SEGURIDAD Y ACCESOS (Completo — 6 tablas)
-- Orden de ejecución: 01 -> 02 -> 03 -> 04 -> 05 -> 06
-- Tablas incluidas:
--   - Rol (3), Permiso (12), RolPermiso (18)
--   - Usuario (1 admin + 612 cuentas 'Docente' + 23 'Comisión de Evaluación')
--   - SesionUsuario (9 sesiones históricas cerradas)
--   - Auditoria (11 registros históricos trazables a SesionUsuario)
-- Credenciales de demostración (hashes Argon2id m=19456, t=2, p=1):
--   - Administrador (admin): Legajos2026!
--   - Docentes (612 cuentas, incl. iimana / DNI 02867046): LegajosDocente2026!
--   - Comisión de Evaluación (23 cuentas eval.*): LegajosEvaluador2026!
-- Nota: según backend/migrations/9_usuarios_sin_correo.sql, nombreUsuario usa
--       únicamente la parte local (sin '@dominio').
-- =============================================================================

BEGIN;

-- 1. Roles del sistema (3)
INSERT INTO app.Rol (nombre, descripcion, activo) VALUES
    ('Docente', 'Docente ordinario titular de legajo y postulaciones', TRUE),
    ('Comisión de Evaluación', 'Integrante de comisión evaluadora de facultad o departamento', TRUE),
    ('Administrador', 'Administrador general del sistema de legajos', TRUE)
ON CONFLICT (nombre) DO NOTHING;

-- 2. Permisos del sistema (12)
INSERT INTO app.Permiso (nombre, descripcion, activo) VALUES
    ('gestionar_usuarios', 'Administrar usuarios, roles y permisos del sistema', TRUE),
    ('gestionar_organizacion', 'Administrar facultades, departamentos, docentes y tipos documentales', TRUE),
    ('gestionar_tablas', 'Administrar versiones y estructura de tablas de calificación', TRUE),
    ('gestionar_convocatorias', 'Crear, abrir y cerrar convocatorias de ratificación y promoción', TRUE),
    ('gestionar_comisiones', 'Instalar comisiones evaluadoras, miembros y asignaciones', TRUE),
    ('registrar_legajo', 'Aperturar legajo personal, registrar méritos y cargar versiones', TRUE),
    ('presentar_postulacion', 'Postular a convocatorias vigentes y presentar méritos', TRUE),
    ('validar_documentos', 'Validar documentos presentados y registrar observaciones', TRUE),
    ('evaluar_legajo', 'Calificar méritos, pruebas y aplicar ajustes de puntaje', TRUE),
    ('emitir_informes', 'Cerrar evaluaciones, emitir y publicar informes de resultado', TRUE),
    ('registrar_reclamo', 'Presentar reclamos documentados sobre informes publicados', TRUE),
    ('ver_auditoria', 'Consultar la bitácora de actividad y auditoría del sistema', TRUE)
ON CONFLICT (nombre) DO NOTHING;

-- 3. Asignación RolPermiso (18)
INSERT INTO app.RolPermiso (idRol, idPermiso, activo)
SELECT r.id, p.id, TRUE
FROM (VALUES
    ('Administrador', 'gestionar_usuarios'),
    ('Administrador', 'gestionar_organizacion'),
    ('Administrador', 'gestionar_tablas'),
    ('Administrador', 'gestionar_convocatorias'),
    ('Administrador', 'gestionar_comisiones'),
    ('Administrador', 'ver_auditoria'),
    ('Docente', 'registrar_legajo'),
    ('Docente', 'presentar_postulacion'),
    ('Docente', 'registrar_reclamo'),
    ('Comisión de Evaluación', 'validar_documentos'),
    ('Comisión de Evaluación', 'evaluar_legajo'),
    ('Comisión de Evaluación', 'emitir_informes'),
    ('Comisión de Evaluación', 'ver_auditoria'),
    ('Administrador', 'registrar_legajo'),
    ('Administrador', 'presentar_postulacion'),
    ('Administrador', 'emitir_informes'),
    ('Docente', 'validar_documentos'),
    ('Docente', 'emitir_informes')
) AS datos(rol_nombre, permiso_nombre)
JOIN app.Rol r ON r.nombre = datos.rol_nombre
JOIN app.Permiso p ON p.nombre = datos.permiso_nombre
ON CONFLICT (idRol, idPermiso) DO NOTHING;

-- 4. Usuario Administrador (respeta índice parcial ux_usuario_admin_activo)
-- Contraseña demo: Legajos2026!
INSERT INTO app.Usuario (idRol, idDocente, nombreUsuario, contrasenaHash, activo, esAdministrador)
SELECT
    r.id,
    NULL,
    'admin',
    '$argon2id$v=19$m=19456,t=2,p=1$EMq/1qyS2BgKzV66Se+ObA$xVzdN3qxPdinmuLJwVkKbbZo9GqNjWOl4JuKD4bunqo',
    TRUE,
    TRUE
FROM app.Rol r
WHERE r.nombre = 'Administrador'
  AND NOT EXISTS (
      SELECT 1 FROM app.Usuario WHERE esAdministrador = TRUE AND activo = TRUE
  )
ON CONFLICT (nombreUsuario) DO NOTHING;

-- 5. Cuentas de Usuario para todos los docentes registrados (612 cuentas 'Docente')
-- Contraseña demo docentes: LegajosDocente2026!
INSERT INTO app.Usuario (idRol, idDocente, nombreUsuario, contrasenaHash, activo, esAdministrador)
SELECT
    r.id,
    d.id,
    split_part(d.correoInstitucional, '@', 1),
    '$argon2id$v=19$m=19456,t=2,p=1$DkUwMm4Z7XP+xmO4BB14lw$dJ9zQPLNEU0BRR0pE+W+KJ8AFQKVxtcPaUY9BWaqyMo',
    TRUE,
    FALSE
FROM app.Docente d
CROSS JOIN app.Rol r
WHERE r.nombre = 'Docente'
  AND NOT EXISTS (
      SELECT 1 FROM app.Usuario u
      WHERE u.idDocente = d.id AND u.idRol = r.id
  )
ON CONFLICT (nombreUsuario) DO NOTHING;

-- Normaliza los nombres de usuario que contenían correo institucional para que
-- todos los usuarios accedan únicamente con nombre de usuario (sin '@').
UPDATE app.Usuario
SET nombreUsuario = split_part(nombreUsuario, '@', 1)
WHERE nombreUsuario LIKE '%@%';



-- 6. Cuentas de Evaluadores para docentes Principales (23 cuentas 'Comisión de Evaluación')
-- Contraseña demo evaluadores (eval.*): LegajosEvaluador2026!
INSERT INTO app.Usuario (idRol, idDocente, nombreUsuario, contrasenaHash, activo, esAdministrador)
SELECT
    r.id,
    d.id,
    'eval.' || split_part(d.correoInstitucional, '@', 1),
    '$argon2id$v=19$m=19456,t=2,p=1$XP8//2XiMPOmVmUNZ2l6Tw$CHeH3wOZPf6AgL6EiR6YSgwzyF15cWfGYnVtxnqNgFg',
    TRUE,
    FALSE
FROM app.Docente d
CROSS JOIN app.Rol r
WHERE r.nombre = 'Comisión de Evaluación'
  AND d.dni IN (
      -- Ingeniería Industrial (14 Principales)
      '02652655', '02715290', '02817835', '02804991', '03303253',
      '02671635', '02876443', '02617379', '02655464', '02876082',
      '07033069', '03647267', '02650156', '02667267',
      -- Ciencias Contables y Financieras (9 Principales)
      '17914687', '02784330', '03565119', '02655931', '03588139',
      '02688277', '02647906', '02647251', '02666472'
  )
  AND NOT EXISTS (
      SELECT 1 FROM app.Usuario u
      WHERE u.idDocente = d.id AND u.idRol = r.id
  )
ON CONFLICT (nombreUsuario) DO NOTHING;

-- 7. Sesiones de Usuario históricas (9 sesiones cerradas)
INSERT INTO app.SesionUsuario (idUsuario, iniciadaEn, cerradaEn, detallesTecnicos)
SELECT
    u.id,
    datos.iniciada_en,
    datos.cerrada_en,
    datos.detalles
FROM (VALUES
    ('admin', TIMESTAMPTZ '2025-05-05 07:50:00-05', TIMESTAMPTZ '2025-05-05 18:30:00-05', '{"origen":"semilla_historica","modulo":"convocatorias_2025","recordar":false}'::JSONB),
    ('admin', TIMESTAMPTZ '2025-05-12 07:50:00-05', TIMESTAMPTZ '2025-05-12 18:30:00-05', '{"origen":"semilla_historica","modulo":"comisiones_2025","recordar":false}'::JSONB),
    ('eval.madrianzenl', TIMESTAMPTZ '2025-05-21 08:30:00-05', TIMESTAMPTZ '2025-05-21 17:00:00-05', '{"origen":"semilla_historica","modulo":"evaluacion_fii_2025","recordar":false}'::JSONB),
    ('eval.rcorream', TIMESTAMPTZ '2025-05-18 09:00:00-05', TIMESTAMPTZ '2025-05-18 16:00:00-05', '{"origen":"semilla_historica","modulo":"validacion_daiinfo_2025","recordar":false}'::JSONB),
    ('eval.halzamorar', TIMESTAMPTZ '2025-05-21 09:00:00-05', TIMESTAMPTZ '2025-05-21 16:30:00-05', '{"origen":"semilla_historica","modulo":"evaluacion_daii_2025","recordar":false}'::JSONB),
    ('eval.jjimenezc', TIMESTAMPTZ '2025-05-21 09:00:00-05', TIMESTAMPTZ '2025-05-21 16:30:00-05', '{"origen":"semilla_historica","modulo":"evaluacion_daaia_2025","recordar":false}'::JSONB),
    ('eval.ecaceresf', TIMESTAMPTZ '2025-05-28 08:30:00-05', TIMESTAMPTZ '2025-05-28 17:00:00-05', '{"origen":"semilla_historica","modulo":"evaluacion_fccf_2025","recordar":false}'::JSONB),
    ('eval.ecaceresf', TIMESTAMPTZ '2026-05-20 08:30:00-05', TIMESTAMPTZ '2026-05-20 17:30:00-05', '{"origen":"semilla_historica","modulo":"promocion_fccf_2026","recordar":false}'::JSONB),
    ('jsandovalr', TIMESTAMPTZ '2025-05-22 18:00:00-05', TIMESTAMPTZ '2025-05-22 20:00:00-05', '{"origen":"semilla_historica","modulo":"reclamo_docente_2025","recordar":false}'::JSONB)
) AS datos(nombre_usuario, iniciada_en, cerrada_en, detalles)
JOIN app.Usuario u ON u.nombreUsuario = datos.nombre_usuario
WHERE NOT EXISTS (
    SELECT 1
    FROM app.SesionUsuario s
    WHERE s.idUsuario = u.id AND s.iniciadaEn = datos.iniciada_en
);

-- 8. Auditoría histórica (11 eventos dentro de sus sesiones correspondientes)
INSERT INTO app.Auditoria (idUsuario, idSesionUsuario, idVersionDoc, accion, fechaHora, antes, despues)
SELECT
    u.id,
    s.id,
    NULL,
    datos.accion,
    datos.fecha_hora,
    datos.antes,
    datos.despues
FROM (VALUES
    ('admin', TIMESTAMPTZ '2025-05-05 07:50:00-05', 'CREAR_CONVOCATORIA', TIMESTAMPTZ '2025-05-05 08:05:00.000-05', 'null'::JSONB, '{"num_resolucion":"R.C.F. N° 118-2025-FII-UNP","estado":"0"}'::JSONB),
    ('admin', TIMESTAMPTZ '2025-05-05 07:50:00-05', 'CREAR_COMISIONEVALUADORA', TIMESTAMPTZ '2025-05-05 09:30:00.000-05', 'null'::JSONB, '{"convocatoria":"R.C.F. N° 118-2025-FII-UNP","departamentos":["DAIINFO","DAII","DAAIA"]}'::JSONB),
    ('admin', TIMESTAMPTZ '2025-05-12 07:50:00-05', 'CREAR_CONVOCATORIA', TIMESTAMPTZ '2025-05-12 08:10:00.000-05', 'null'::JSONB, '{"num_resolucion":"R.C.F. N° 094-2025-FCCF-UNP","estado":"0"}'::JSONB),
    ('admin', TIMESTAMPTZ '2025-05-12 07:50:00-05', 'ASIGNAR_COMISIONES_2025', TIMESTAMPTZ '2025-05-12 16:00:00.000-05', 'null'::JSONB, '{"total_asignaciones":9}'::JSONB),
    ('eval.rcorream', TIMESTAMPTZ '2025-05-18 09:00:00-05', 'ACTUALIZAR_VALIDACION_DOCUMENTO', TIMESTAMPTZ '2025-05-18 10:30:00.000-05', '{"decision":null}'::JSONB, '{"decision":true,"observacion_subsanada":true}'::JSONB),
    ('eval.madrianzenl', TIMESTAMPTZ '2025-05-21 08:30:00-05', 'CERRAR_EVALUACION_CON_INFORME', TIMESTAMPTZ '2025-05-21 13:15:00.000-05', '{"estado":"0"}'::JSONB, '{"estado":"1","publicado":true,"facultad":"Ingeniería Industrial"}'::JSONB),
    ('eval.halzamorar', TIMESTAMPTZ '2025-05-21 09:00:00-05', 'RECALCULAR_TOTAL_EVALUACION', TIMESTAMPTZ '2025-05-21 12:45:00.000-05', '{"puntajeTotal":null}'::JSONB, '{"departamento":"DAII","cumpleMinimo":false}'::JSONB),
    ('eval.jjimenezc', TIMESTAMPTZ '2025-05-21 09:00:00-05', 'PUBLICAR_INFORME', TIMESTAMPTZ '2025-05-21 14:10:00.000-05', '{"estadoPublicacion":false}'::JSONB, '{"estadoPublicacion":true,"departamento":"DAAIA"}'::JSONB),
    ('eval.ecaceresf', TIMESTAMPTZ '2025-05-28 08:30:00-05', 'CERRAR_EVALUACION_CON_INFORME', TIMESTAMPTZ '2025-05-28 13:20:00.000-05', '{"estado":"0"}'::JSONB, '{"estado":"1","publicado":true,"facultad":"Ciencias Contables y Financieras"}'::JSONB),
    ('eval.ecaceresf', TIMESTAMPTZ '2026-05-20 08:30:00-05', 'DECLARAR_GANADORES_PROMOCION', TIMESTAMPTZ '2026-05-20 14:30:00.000-05', '{"estado":"0"}'::JSONB, '{"convocatoria":"R.R. N° 214-2026-UNP","ganadores":["02766938","02618490"]}'::JSONB),
    ('jsandovalr', TIMESTAMPTZ '2025-05-22 18:00:00-05', 'REGISTRAR_RECLAMO_EVALUACION', TIMESTAMPTZ '2025-05-22 19:00:00.000-05', 'null'::JSONB, '{"docente":"02786563","motivo":"Revisión de informe departamental"}'::JSONB)
) AS datos(nombre_usuario, sesion_inicio, accion, fecha_hora, antes, despues)
JOIN app.Usuario u ON u.nombreUsuario = datos.nombre_usuario
JOIN app.SesionUsuario s ON s.idUsuario = u.id AND s.iniciadaEn = datos.sesion_inicio
WHERE NOT EXISTS (
    SELECT 1
    FROM app.Auditoria a
    WHERE a.idUsuario = u.id AND a.accion = datos.accion AND a.fechaHora = datos.fecha_hora
);

DO $$
DECLARE
    v_total_roles INTEGER;
    v_total_permisos INTEGER;
    v_total_rp INTEGER;
    v_total_admin INTEGER;
    v_docentes_sin_usuario INTEGER;
    v_total_usuarios_docentes INTEGER;
    v_total_evaluadores INTEGER;
    v_exceso_cuentas INTEGER;
    v_sesiones INTEGER;
    v_auditorias INTEGER;
BEGIN
    SELECT count(*) INTO v_total_roles
    FROM app.Rol
    WHERE nombre IN ('Docente', 'Comisión de Evaluación', 'Administrador') AND activo = TRUE;
    IF v_total_roles <> 3 THEN
        RAISE EXCEPTION 'Faltan roles activos requeridos en app.Rol (encontrados: %).', v_total_roles;
    END IF;

    SELECT count(*) INTO v_total_permisos FROM app.Permiso WHERE activo = TRUE;
    SELECT count(*) INTO v_total_rp FROM app.RolPermiso WHERE activo = TRUE;
    IF v_total_permisos < 12 OR v_total_rp < 16 THEN
        RAISE EXCEPTION 'Permisos o RolPermiso incompletos (permisos: %, rol_permiso: %).', v_total_permisos, v_total_rp;
    END IF;

    SELECT count(*) INTO v_total_admin
    FROM app.Usuario
    WHERE esAdministrador = TRUE AND activo = TRUE;
    IF v_total_admin <> 1 THEN
        RAISE EXCEPTION 'Se esperaba exactamente 1 administrador activo en app.Usuario (encontrados: %).', v_total_admin;
    END IF;

    SELECT count(*) INTO v_docentes_sin_usuario
    FROM app.Docente d
    WHERE NOT EXISTS (
        SELECT 1
        FROM app.Usuario u
        JOIN app.Rol r ON r.id = u.idRol
        WHERE u.idDocente = d.id AND r.nombre = 'Docente'
    );
    IF v_docentes_sin_usuario > 0 THEN
        RAISE EXCEPTION 'Existen % docentes sin cuenta de usuario asociada.', v_docentes_sin_usuario;
    END IF;

    SELECT count(*) INTO v_total_usuarios_docentes
    FROM app.Usuario u
    JOIN app.Rol r ON r.id = u.idRol
    WHERE r.nombre = 'Docente' AND u.idDocente IS NOT NULL;
    IF v_total_usuarios_docentes < 258 THEN
        RAISE EXCEPTION 'Se esperaban al menos 258 usuarios con rol Docente (encontrados: %).', v_total_usuarios_docentes;
    END IF;

    SELECT count(*) INTO v_total_evaluadores
    FROM app.Usuario u
    JOIN app.Rol r ON r.id = u.idRol
    WHERE r.nombre = 'Comisión de Evaluación' AND u.idDocente IS NOT NULL;
    IF v_total_evaluadores < 23 THEN
        RAISE EXCEPTION 'Se esperaban al menos 23 usuarios con rol Comisión de Evaluación (encontrados: %).', v_total_evaluadores;
    END IF;

    SELECT count(*) INTO v_exceso_cuentas
    FROM (
        SELECT idDocente
        FROM app.Usuario
        WHERE idDocente IS NOT NULL
        GROUP BY idDocente
        HAVING count(*) > 2
    ) t;
    IF v_exceso_cuentas > 0 THEN
        RAISE EXCEPTION 'Existen % docentes que superan el máximo de 2 cuentas.', v_exceso_cuentas;
    END IF;

    SELECT count(*) INTO v_sesiones FROM app.SesionUsuario;
    SELECT count(*) INTO v_auditorias FROM app.Auditoria;
    IF v_sesiones < 9 OR v_auditorias < 11 THEN
        RAISE EXCEPTION 'Sesiones o auditoría incompletas (sesiones: %, auditoría: %).', v_sesiones, v_auditorias;
    END IF;
END $$;

COMMIT;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Neon (High) | Fecha: 2026-11-25 09:24:00-05:00
