-- =============================================================================
-- Grupo: DEMOSTRACION POR DEPARTAMENTO ACADEMICO
-- Requisitos: ejecutar luego del esquema y de 02_grupo_docente.sql / 03_grupo_seguridad_y_accesos.sql.
-- Departamentos: Ingenieria Informatica (FII) y Contabilidad General (FCCF).
-- Cuentas docentes de demostracion: usuario institucional; clave LegajosDocente2026!.
-- Cuentas evaluadoras: clave LegajosEvaluador2026!; coordinadores: LegajosCoordinador2026!.
-- Para aplicar RLS, el backend debe establecer app.usuario_id por transaccion
-- despues de autenticar al usuario. Usar una conexion PostgreSQL no superusuario.
-- =============================================================================

-- Usuarios docentes elegidos (usuario = parte local del correo institucional):
-- Facultad de Ingeniería Industrial / Departamento de Ingenieria Informatica
-- Nombre | DNI | Facultad | Usuario
-- Jorge Alvarado Tabacchi | 02606057 | Ingenieria Industrial | jalvaradot
-- Pedro Antonio Criollo Gonzales | 02817835 | Ingenieria Industrial | pcriollog
-- Ivan Danelgi Iman Agurto | 02867046 | Ingenieria Industrial | iimana
-- Esther Yolanda Lizana Puelles | 02810146 | Ingenieria Industrial | elizanap
-- Jonathan David Nima Ramos | 42627674 | Ingenieria Industrial | jnimar
-- Facultad de Ciencias Contables y Financieras / Departamento de Contabilidad General
-- Oscar Manuel Arellano Castillo | 02655931 | Ciencias Contables y Financieras | oarellanoc
-- Enrique Ramiro Caceres Florian | 17914687 | Ciencias Contables y Financieras | ecaceresf
-- Elberth Enrique Garcia Panta | 03588139 | Ciencias Contables y Financieras | egarciap
-- Cenon Arcadio Neira Camizan | 02688277 | Ciencias Contables y Financieras | cneirac
-- Roman Vilchez Inga | 02666472 | Ciencias Contables y Financieras | rvilchezi

BEGIN;

-- Restriccion permanente en base de datos: comision + puesto + evaluador.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_catalog.pg_constraint
        WHERE conrelid = 'app.miembrocomision'::regclass
          AND conname = 'uq_miembrocomision_comision_cargo_evaluador'
    ) THEN
        ALTER TABLE app.MiembroComision
            ADD CONSTRAINT uq_miembrocomision_comision_cargo_evaluador
            UNIQUE (idComision, cargo, idUsuario);
    END IF;
END
$$;

-- Facultad de Ingeniería Industrial / Departamento Academico de Ingenieria Informatica
-- Facultad de Ciencias Contables y Financieras / Departamento Academico de Contabilidad General
WITH seleccion(dni, nombre_usuario) AS (
    VALUES
        ('02606057', 'jalvaradot'),
        ('02817835', 'pcriollog'),
        ('02867046', 'iimana'),
        ('02810146', 'elizanap'),
        ('42627674', 'jnimar'),
        ('02655931', 'oarellanoc'),
        ('17914687', 'ecaceresf'),
        ('03588139', 'egarciap'),
        ('02688277', 'cneirac'),
        ('02666472', 'rvilchezi')
), cuenta AS (
    SELECT s.nombre_usuario, d.id AS id_docente, r.id AS id_rol
    FROM seleccion s
    JOIN app.Docente d ON d.dni = s.dni
    JOIN app.Rol r ON r.nombre = 'Docente'
)
UPDATE app.Usuario u
SET nombreUsuario = c.nombre_usuario,
    contrasenaHash = '$argon2id$v=19$m=19456,t=2,p=1$DkUwMm4Z7XP+xmO4BB14lw$dJ9zQPLNEU0BRR0pE+W+KJ8AFQKVxtcPaUY9BWaqyMo',
    activo = TRUE
FROM cuenta c
WHERE u.idDocente = c.id_docente AND u.idRol = c.id_rol;

WITH seleccion(dni, nombre_usuario) AS (
    VALUES
        ('02606057', 'jalvaradot'),
        ('02817835', 'pcriollog'),
        ('02867046', 'iimana'),
        ('02810146', 'elizanap'),
        ('42627674', 'jnimar'),
        ('02655931', 'oarellanoc'),
        ('17914687', 'ecaceresf'),
        ('03588139', 'egarciap'),
        ('02688277', 'cneirac'),
        ('02666472', 'rvilchezi')
)
INSERT INTO app.Usuario (
    idRol, idDocente, nombreUsuario, contrasenaHash, activo, esAdministrador
)
SELECT r.id, d.id, s.nombre_usuario,
       '$argon2id$v=19$m=19456,t=2,p=1$DkUwMm4Z7XP+xmO4BB14lw$dJ9zQPLNEU0BRR0pE+W+KJ8AFQKVxtcPaUY9BWaqyMo',
       TRUE, FALSE
FROM seleccion s
JOIN app.Docente d ON d.dni = s.dni
JOIN app.Rol r ON r.nombre = 'Docente'
WHERE NOT EXISTS (
    SELECT 1 FROM app.Usuario u
    WHERE u.idDocente = d.id AND u.idRol = r.id
)
ON CONFLICT (nombreUsuario) DO NOTHING;

-- Convocatorias abiertas de demostracion; tipoProceso FALSE = ratificacion.
INSERT INTO app.Convocatoria (
    idFacultad, idTablaCalificacion, tipoProceso, numResolucion,
    fechaApertura, fechaCierre, estado
)
SELECT f.id, tc.id, FALSE, x.resolucion,
       TIMESTAMPTZ '2026-11-26 08:00:00-05', NULL, '0'
FROM (VALUES
    ('Facultad de Ingeniería Industrial', 'DEMO-2026-FII'),
    ('Facultad de Ciencias Contables y Financieras', 'DEMO-2026-FCCF')
) AS x(nombre_facultad, resolucion)
JOIN app.Facultad f ON f.nombre = x.nombre_facultad
JOIN app.TablaCalificaciones tc
  ON tc.resolucion = 'Resolución Nº 218-CU 2015'
 AND tc.version = 1
WHERE NOT EXISTS (
    SELECT 1 FROM app.Convocatoria c WHERE c.numResolucion = x.resolucion
);

-- Una comision instalada para cada departamento de trabajo.
INSERT INTO app.ComisionEvaluadora (idConvocatoria, idDepartamento, fechaInstalacion)
SELECT c.id, d.id, DATE '2026-11-26'
FROM (VALUES
    ('DEMO-2026-FII', 'Departamento Académico de Ingeniería Informática'),
    ('DEMO-2026-FCCF', 'Departamento Académico de Contabilidad General')
) AS x(resolucion, nombre_departamento)
JOIN app.Convocatoria c ON c.numResolucion = x.resolucion
JOIN app.DepartamentoAcademico d ON d.nombre = x.nombre_departamento
WHERE NOT EXISTS (
    SELECT 1 FROM app.ComisionEvaluadora ce
    WHERE ce.idConvocatoria = c.id AND ce.idDepartamento = d.id
);

UPDATE app.ComisionEvaluadora ce
SET fechaInstalacion = DATE '2026-11-26'
FROM app.Convocatoria c
WHERE ce.idConvocatoria = c.id
  AND c.numResolucion IN ('DEMO-2026-FII', 'DEMO-2026-FCCF')
  AND ce.fechaInstalacion IS NULL;

-- Crea/actualiza las cuentas evaluadoras. La contraseña docente de demostracion
-- se mantiene igual para estas cuentas: LegajosEvaluador2026!.
WITH evaluadores(dni, usuario) AS (
    VALUES
        ('02817835', 'pcriollog'),
        ('02606057', 'jalvaradot'),
        ('02810146', 'elizanap'),
        ('42627674', 'jnimar'),
        ('02655931', 'oarellanoc'),
        ('17914687', 'ecaceresf'),
        ('03588139', 'egarciap'),
        ('02688277', 'cneirac')
), cuenta AS (
    SELECT 'eval.' || e.usuario AS nombre_usuario, d.id AS id_docente, r.id AS id_rol
    FROM evaluadores e
    JOIN app.Docente d ON d.dni = e.dni
    JOIN app.Rol r ON r.nombre = 'Comisión de Evaluación'
)
UPDATE app.Usuario u
SET nombreUsuario = c.nombre_usuario,
    contrasenaHash = '$argon2id$v=19$m=19456,t=2,p=1$XP8//2XiMPOmVmUNZ2l6Tw$CHeH3wOZPf6AgL6EiR6YSgwzyF15cWfGYnVtxnqNgFg',
    activo = TRUE
FROM cuenta c
WHERE u.idDocente = c.id_docente AND u.idRol = c.id_rol;

WITH evaluadores(dni, usuario) AS (
    VALUES
        ('02817835', 'pcriollog'),
        ('02606057', 'jalvaradot'),
        ('02810146', 'elizanap'),
        ('42627674', 'jnimar'),
        ('02655931', 'oarellanoc'),
        ('17914687', 'ecaceresf'),
        ('03588139', 'egarciap'),
        ('02688277', 'cneirac')
)
INSERT INTO app.Usuario (
    idRol, idDocente, nombreUsuario, contrasenaHash, activo, esAdministrador
)
SELECT r.id, d.id, 'eval.' || e.usuario,
       '$argon2id$v=19$m=19456,t=2,p=1$XP8//2XiMPOmVmUNZ2l6Tw$CHeH3wOZPf6AgL6EiR6YSgwzyF15cWfGYnVtxnqNgFg',
       TRUE, FALSE
FROM evaluadores e
JOIN app.Docente d ON d.dni = e.dni
JOIN app.Rol r ON r.nombre = 'Comisión de Evaluación'
WHERE NOT EXISTS (
    SELECT 1 FROM app.Usuario u
    WHERE u.idDocente = d.id AND u.idRol = r.id
)
ON CONFLICT (nombreUsuario) DO NOTHING;

-- Cuatro evaluadores por comision usando los cargos definidos en frontend (schema.ts).
DELETE FROM app.MiembroComision m
USING app.ComisionEvaluadora ce, app.Convocatoria c
WHERE m.idComision = ce.id
  AND ce.idConvocatoria = c.id
  AND c.numResolucion IN ('DEMO-2026-FII', 'DEMO-2026-FCCF')
  AND m.cargo IN ('Presidente-Ordinario', 'Secretario', 'Vocal');

INSERT INTO app.MiembroComision (
    idComision, idUsuario, cargo, fechaIncorporacion, fechaTermino
)
SELECT ce.id, u.id, x.cargo, CURRENT_DATE, NULL
FROM (VALUES
    -- Facultad de Ingeniería Industrial / Ingenieria Informatica
    ('DEMO-2026-FII', 'Departamento Académico de Ingeniería Informática', 'eval.pcriollog', 'Presidente - Docente ordinario'),
    ('DEMO-2026-FII', 'Departamento Académico de Ingeniería Informática', 'eval.jalvaradot', 'Director de DA'),
    ('DEMO-2026-FII', 'Departamento Académico de Ingeniería Informática', 'eval.elizanap', 'Profesor de la especialidad'),
    ('DEMO-2026-FII', 'Departamento Académico de Ingeniería Informática', 'eval.jnimar', 'Decano designado'),
    -- Facultad de Ciencias Contables y Financieras / Contabilidad General
    ('DEMO-2026-FCCF', 'Departamento Académico de Contabilidad General', 'eval.oarellanoc', 'Presidente - Docente ordinario'),
    ('DEMO-2026-FCCF', 'Departamento Académico de Contabilidad General', 'eval.ecaceresf', 'Director de DA'),
    ('DEMO-2026-FCCF', 'Departamento Académico de Contabilidad General', 'eval.egarciap', 'Profesor de la especialidad'),
    ('DEMO-2026-FCCF', 'Departamento Académico de Contabilidad General', 'eval.cneirac', 'Decano designado')
) AS x(resolucion, departamento, usuario, cargo)
JOIN app.Convocatoria c ON c.numResolucion = x.resolucion
JOIN app.ComisionEvaluadora ce ON ce.idConvocatoria = c.id
JOIN app.DepartamentoAcademico d
  ON d.id = ce.idDepartamento AND d.nombre = x.departamento
JOIN app.Usuario u ON u.nombreUsuario = x.usuario
WHERE NOT EXISTS (
    SELECT 1 FROM app.MiembroComision m
    WHERE m.idComision = ce.id AND m.cargo = x.cargo AND m.idUsuario = u.id
)
ON CONFLICT (idComision, cargo, idUsuario) DO NOTHING;

-- Postulaciones previas calificadas: todos los docentes elegibles (no evaluadores)
-- de cada departamento excepto uno para la demostracion en vivo:
--   * FII (Ingenieria Informatica): falta unicamente 02867046 (iimana - Ivan Iman).
--   * FCCF (Contabilidad General): falta unicamente 02666472 (rvilchezi - Roman Vilchez).
INSERT INTO app.Postulacion (
    idConvocatoria, idLegajo, fechaHora, estado, categoriaSolicitada
)
SELECT
    c.id,
    l.id,
    TIMESTAMPTZ '2026-11-26 09:00:00-05',
    '1',
    NULL
FROM (VALUES
    ('DEMO-2026-FII', 'Departamento Académico de Ingeniería Informática', '02867046'),
    ('DEMO-2026-FCCF', 'Departamento Académico de Contabilidad General', '02666472')
) AS x(resolucion, departamento, dni_faltante)
JOIN app.Convocatoria c ON c.numResolucion = x.resolucion
JOIN app.DepartamentoAcademico d ON d.nombre = x.departamento
JOIN app.Docente doc ON doc.idDepartamento = d.id
JOIN app.Legajo l ON l.idDocente = doc.id
WHERE doc.dni <> x.dni_faltante
  AND NOT EXISTS (
      SELECT 1
      FROM app.ComisionEvaluadora ce
      JOIN app.MiembroComision mc ON mc.idComision = ce.id
      JOIN app.Usuario u ON u.id = mc.idUsuario
      WHERE ce.idConvocatoria = c.id
        AND u.idDocente = doc.id
  )
ON CONFLICT (idConvocatoria, idLegajo) DO NOTHING;

-- Asignacion de todas las postulaciones a la comision unica de su departamento.
INSERT INTO app.AsignacionComision (idPostulacion, idComision, fecha)
SELECT
    p.id,
    ce.id,
    DATE '2026-11-26'
FROM app.Postulacion p
JOIN app.Convocatoria c ON c.id = p.idConvocatoria
JOIN app.Legajo l ON l.id = p.idLegajo
JOIN app.Docente doc ON doc.id = l.idDocente
JOIN app.ComisionEvaluadora ce ON ce.idConvocatoria = c.id AND ce.idDepartamento = doc.idDepartamento
WHERE c.numResolucion IN ('DEMO-2026-FII', 'DEMO-2026-FCCF')
ON CONFLICT (idPostulacion, idComision) DO NOTHING;

-- Presentacion de meritos para las postulaciones de demostracion.
WITH meritos_mapeados AS (
    SELECT
        p.id AS id_postulacion,
        rm.id AS id_merito,
        vd1.id AS id_version_v1,
        rm.descripcion,
        p.fechaHora AS fecha_postulacion,
        (rm."datosespecíficos"::JSONB #>> '{encuesta,resultado}')::NUMERIC AS enc_res,
        row_number() OVER (
            PARTITION BY p.id, (
                rm.descripcion = 'Artículo de investigación científica publicado en revista indizada'
                OR rm.descripcion LIKE 'Segundo trabajo de investigaci%'
            )
            ORDER BY rm.fechaMerito, rm.id
        ) AS inv_ord
    FROM app.Postulacion p
    JOIN app.Convocatoria c ON c.id = p.idConvocatoria
    JOIN app.Legajo l ON l.id = p.idLegajo
    JOIN app.RegistroMerito rm ON rm.idLegajo = l.id
    JOIN app.VersionDocumento vd1 ON vd1.idRegistroMerito = rm.id AND vd1.numeroVersion = 1
    WHERE c.numResolucion IN ('DEMO-2026-FII', 'DEMO-2026-FCCF')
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
              OR m.descripcion LIKE 'Segundo trabajo de investigaci%' THEN (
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
    c.fecha_postulacion + INTERVAL '5 minutes'
FROM conceptos c
ON CONFLICT (idPostulacion, idRegistroMerito) DO NOTHING;

-- Validacion documental y calificacion completa de los docentes ya postulados.
DO $$
DECLARE
    v_ctx_user INT;
    v_ctx_sesion BIGINT;
    asig RECORD;
    v_eval_id INT;
    v_fecha_ini TIMESTAMPTZ := TIMESTAMPTZ '2026-11-26 10:00:00-05';
    v_fecha_fin TIMESTAMPTZ := TIMESTAMPTZ '2026-11-26 11:00:00-05';
    v_prueba_cm INT;
    v_prueba_ep INT;
    v_rubros JSONB;
    v_rubro RECORD;
    v_parte JSONB;
    v_total NUMERIC;
    v_cumple BOOLEAN;
    v_reco TEXT;
    v_contenido JSONB;
    v_num_inf SMALLINT;
BEGIN
    SELECT u.id, s.id INTO v_ctx_user, v_ctx_sesion
    FROM app.Usuario u
    JOIN app.SesionUsuario s ON s.idUsuario = u.id
    WHERE u.nombreUsuario = 'admin'
    ORDER BY s.id DESC
    LIMIT 1;

    PERFORM set_config('legajos.id_usuario', v_ctx_user::TEXT, TRUE);
    PERFORM set_config('legajos.id_sesion', v_ctx_sesion::TEXT, TRUE);

    INSERT INTO app.ValidacionDocumento (idPresentacionM, decision, fechaHora)
    SELECT
        pm.id,
        TRUE,
        TIMESTAMPTZ '2026-11-26 09:30:00-05'
    FROM app.PresentacionMerito pm
    JOIN app.Postulacion p ON p.id = pm.idPostulacion
    JOIN app.Convocatoria c ON c.id = p.idConvocatoria
    WHERE c.numResolucion IN ('DEMO-2026-FII', 'DEMO-2026-FCCF')
    ON CONFLICT (idPresentacionM) DO NOTHING;

    PERFORM set_config('legajos.id_usuario', '', TRUE);
    PERFORM set_config('legajos.id_sesion', '', TRUE);

    SELECT COALESCE(max(numero), 0) INTO v_num_inf FROM app.InformeEvaluacion;

    FOR asig IN
        SELECT
            ac.id AS id_asig,
            p.id AS id_post,
            c.idTablaCalificacion
        FROM app.AsignacionComision ac
        JOIN app.Postulacion p ON p.id = ac.idPostulacion
        JOIN app.Convocatoria c ON c.id = p.idConvocatoria
        WHERE c.numResolucion IN ('DEMO-2026-FII', 'DEMO-2026-FCCF')
        ORDER BY ac.id
    LOOP
        SELECT id INTO v_eval_id FROM app.EvaluacionLegajo WHERE idComisionAsignada = asig.id_asig;
        IF v_eval_id IS NOT NULL THEN
            CONTINUE;
        END IF;

        v_num_inf := v_num_inf + 1;

        INSERT INTO app.EvaluacionLegajo (idComisionAsignada, fechaInicio, estado)
        VALUES (asig.id_asig, v_fecha_ini, '0')
        RETURNING id INTO v_eval_id;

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
            v_fecha_ini + INTERVAL '15 minutes'
        FROM app.PresentacionMerito pm
        JOIN app.RegistroMerito rm ON rm.id = pm.idRegistroMerito
        LEFT JOIN app.Item it ON it.id = pm.idItem
        JOIN app.SubRubro sr ON sr.id = COALESCE(pm.idSubRubro, it.idSubRubro)
        JOIN app.Rubro r ON r.id = sr.idRubro
        WHERE pm.idPostulacion = asig.id_post;

        INSERT INTO app.EvaluacionPrueba (idEvaluacionLegajo, denominacion, puntajeTotal, fechaEvaluacion)
        VALUES (v_eval_id, 'CLASE MAGISTRAL', 8.000, v_fecha_ini + INTERVAL '30 minutes')
        RETURNING id INTO v_prueba_cm;

        INSERT INTO app.EvaluacionPrueba (idEvaluacionLegajo, denominacion, puntajeTotal, fechaEvaluacion)
        VALUES (v_eval_id, 'ENTREVISTA PERSONAL', 2.000, v_fecha_ini + INTERVAL '45 minutes')
        RETURNING id INTO v_prueba_ep;

        INSERT INTO app.PruebaEvaluacionDetalle (
            idSubRubro, idItem, idPruebaEvaluacion, denominacion, puntaje, fechaRegistro
        )
        SELECT
            NULL,
            it.id,
            v_prueba_cm,
            it.descripcion,
            it.puntajePorUnidad,
            v_fecha_ini + INTERVAL '30 minutes'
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
            2.000,
            v_fecha_ini + INTERVAL '45 minutes'
        FROM app.SubRubro sr
        JOIN app.Rubro r ON r.id = sr.idRubro
        WHERE r.idTablaCalificacion = asig.idTablaCalificacion AND r.numero = 5 AND sr.orden = 2;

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
        v_reco := CASE
            WHEN v_cumple THEN 'Aprobado con ' || v_total || ' puntos; se recomienda su ratificación en la categoría correspondiente.'
            ELSE 'No alcanza el puntaje mínimo reglamentario (55 puntos) para ratificación docente.'
        END;

        UPDATE app.EvaluacionLegajo
        SET fechaConclusion = v_fecha_fin,
            estado = '1',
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
            'observaciones', '',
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
            v_fecha_fin + INTERVAL '15 minutes'
        );
    END LOOP;

    PERFORM app.comprobar_reglas_implementacion();
END $$;

COMMIT;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Hydrogen (Medium) | Fecha: 2026-11-26 12:12:00-05:00
