-- =============================================================================
-- Grupo: TABLA DE CALIFICACIONES
-- Orden de ejecución: 01 -> 02 -> 03 -> 04 -> 05 -> 06
-- Tablas del modelo: TablaCalificaciones, Rubro, SubRubro, Item
-- Fuente normativa: docs/Legajos_KBase/01-Contexto/Tabla_de_Calificaciones.md
-- Alineado a: backend/migrations/1_tablas.sql y 6_versionado_tablas_calificaciones.sql
-- Nota: la carga inicial de la tabla de calificaciones ya no vive en
--       backend/migrations/; debe ejecutarse este script antes de 02..06.
-- =============================================================================

BEGIN;

DO $$
DECLARE
    v_resolucion TEXT := 'Resolución Nº 218-CU 2015';
    v_vigencia DATE := DATE '2015-04-15';
    v_version SMALLINT := 1;
    tabla_id SMALLINT;
    rubro_id SMALLINT;
    sub_id SMALLINT;
    r RECORD;
    s RECORD;
    i RECORD;
BEGIN
    SELECT id INTO tabla_id
    FROM app.TablaCalificaciones
    WHERE resolucion = v_resolucion AND version = v_version;

    IF tabla_id IS NULL THEN
        INSERT INTO app.TablaCalificaciones (
            resolucion, fechaEnVigencia, fechaCese, activa, puntajeMinimo,
            version, idTablaOrigen
        )
        VALUES (v_resolucion, v_vigencia, NULL, TRUE, 55, v_version, NULL)
        RETURNING id INTO tabla_id;

        -- RUBRO (11 rubros, suma máxima = 100)
        FOR r IN SELECT * FROM (VALUES
          (1,'GRADOS Y TÍTULOS',25,FALSE,'Se califica el grado académico más alto de manera excluyente.','','',''),
          (2,'ACTUALIZACIONES Y CAPACITACIONES',10,TRUE,'','','',''),
          (3,'TRABAJOS DE INVESTIGACIÓN',10,TRUE,'','','Sólo se tomarán en cuenta los trabajos de investigación realizados desde que adquirió la categoría docente sujeta a evaluación.',''),
          (4,'INFORMES DEL DEPARTAMENTO ACADÉMICO',6,TRUE,'El cumplimiento del 100% de actividades en a), b), c), d) o e) significará el otorgamiento de porcentaje máximo.','','',''),
          (5,'CLASE MAGISTRAL Y ENTREVISTA PERSONAL',10,TRUE,'','','',''),
          (6,'CARGOS DIRECTIVOS O APOYO ADMINISTRATIVO',7,TRUE,'','','',''),
          (7,'ELABORACIÓN DE MATERIALES DE ENSEÑANZA',3,TRUE,'Los puntajes son acumulativos.','Módulos: Entiéndase por módulos, un documento didáctico que esté disponible en la Biblioteca Central y Biblioteca Especializada de la Facultad, el mismo que debe ser evaluado por el Departamento Académico al que pertenece el docente (por pares académicos) y luego ratificado por el Consejo de Facultad y derivado al Instituto de Investigación de la UNP, para su revisión y emisión de la constancia respectiva.','',''),
          (8,'IDIOMAS',6,TRUE,'Un máximo de 3 (tres) puntos por idioma.','Certificado por el Instituto de Idiomas de la UNP o Institutos Acreditados.','Dominio de un idioma distinto al materno.',''),
          (9,'ASESORÍA A ALUMNOS',9,TRUE,'','','',''),
          (10,'EVALUACIÓN DE LOS ALUMNOS',8,FALSE,'La encuesta por aplicar será elaborada por la Comisión Académica de la UNP y aplicada por cada Facultad al término de cada semestre académico.','','',''),
          (11,'RESPONSABILIDAD SOCIAL UNIVERSITARIA',6,TRUE,'','','','')
        ) AS v(numero,nombre,maximo,acum,generales,documentacion,exclusion,bonificacion)
        LOOP
            INSERT INTO app.Rubro (
                idTablaCalificacion, numero, denominacion, puntajeMaximo, modoAcumulacion, instrucciones
            )
            VALUES (
                tabla_id, r.numero, r.nombre, r.maximo, r.acum,
                jsonb_build_object(
                    'instrucciones',
                    jsonb_build_object(
                        'generales', r.generales,
                        'documentacion', r.documentacion,
                        'regla_exclusion', r.exclusion,
                        'regla_bonificacion', r.bonificacion
                    )
                )
            )
            RETURNING id INTO rubro_id;

            -- SUBRUBRO (18 subrubros)
            FOR s IN SELECT * FROM (VALUES
              (1,1,'Título Profesional',15,FALSE,'','','',''),
              (1,2,'Grado de Maestro o Magíster',20,FALSE,'','','',''),
              (1,3,'Doctor',25,FALSE,'','','',''),
              (2,1,'Participación en eventos académicos',4,TRUE,'En este rubro el puntaje máximo es de cuatro (04) puntos.','',
                'Sólo se evaluarán aquellos eventos obtenidos en la categoría.',
                'Se adicionará 0.5 puntos a cada ítem si el evento fue realizado en el extranjero o tiene carácter internacional.'),
              (2,2,'Capacitaciones con nivel universitario',6,TRUE,
                'Estudios de Maestría o Doctorado, por cada semestre concluido 0.5 puntos: máximo de 3.0. En este rubro el puntaje máximo es de seis (06) puntos.','',
                'Sólo se evaluarán las capacitaciones que se hayan realizado después de haber obtenido la categoría docente cuya ratificación es materia de evaluación.',
                'Se adicionará a cada ítem 0.5 puntos si la capacitación ha sido llevada en el extranjero e implica calificación en instituciones públicas o universidades acreditadas.'),
              (3,1,'Trabajo de investigación',10,FALSE,'','','',''),
              (3,2,'Tesis o tesinas para obtener título profesional',10,TRUE,'','','',''),
              (4,1,'Criterios del informe departamental',6,TRUE,'','','',''),
              (5,1,'Clase magistral',8,TRUE,'','','',''),
              (5,2,'Entrevista personal',2,FALSE,'','','',''),
              (6,1,'Desempeño de cargos directivos o de apoyo administrativo',5,TRUE,
                'Las fracciones menores a un año se puntuarán proporcionalmente.','',
                'Sólo se tomarán en cuenta aquellos cargos que haya ejercido mientras se encontraba en la categoría docente sujeta a ratificación.',''),
              (6,2,'Organización de eventos académicos',2,TRUE,'','',
                'Sólo se tomarán en cuenta aquellos eventos académicos que se hayan realizado mientras se encontraba en la categoría docente sujeta a ratificación.',''),
              (7,1,'Materiales de enseñanza',3,TRUE,'','','',''),
              (8,1,'Dominio de un idioma distinto al materno',6,TRUE,'','','',''),
              (9,1,'Labor de consejería al 100%',4,FALSE,'La labor de consejería el puntaje es del 100%, para lo cual bastará la constancia del Jefe de Departamento a la cual pertenece el docente evaluado, sin ser necesario acreditado debido a que es resultado o consecuencia de la propia naturaleza de la docencia.',
                'Constancia del Jefe de Departamento al cual pertenece el docente evaluado.','',''),
              (9,2,'Asesoría de tesis',5,TRUE,'','','',''),
              (10,1,'Resultados de encuesta estudiantil',8,FALSE,'','','',''),
              (11,1,'Actividades de responsabilidad social universitaria',6,TRUE,'','','','')
            ) AS v(rubro,orden,nombre,maximo,acum,generales,documentacion,exclusion,bonificacion)
            WHERE v.rubro = r.numero LOOP
                INSERT INTO app.SubRubro (
                    idRubro, descripcion, orden, puntajeMaximo, modoAcumulacion, instrucciones
                )
                VALUES (
                    rubro_id, s.nombre, s.orden, s.maximo, s.acum,
                    jsonb_build_object(
                        'instrucciones',
                        jsonb_build_object(
                            'generales', s.generales,
                            'documentacion', s.documentacion,
                            'regla_exclusion', s.exclusion,
                            'regla_bonificacion', s.bonificacion
                        )
                    )
                )
                RETURNING id INTO sub_id;

                -- ITEM (39 ítems; unidad: 0=unidades, 1=años, 2=idioma)
                FOR i IN SELECT * FROM (VALUES
                  (2,1,'Panelista o moderador','0',0.7,NULL,0.5),
                  (2,1,'Ponente','0',1,NULL,0.5),
                  (2,2,'Capacitación de menos de cuarenta horas','0',0.3,NULL,0.5),
                  (2,2,'Capacitación de cuarenta horas hasta tres meses','0',0.5,NULL,0.5),
                  (2,2,'Capacitación de más de tres meses a menos de un año académico','0',1,NULL,0.5),
                  (2,2,'Capacitación de más de un año académico','0',1.5,NULL,0.5),
                  (2,2,'Semestre concluido de maestría o doctorado','0',0.5,3,0.5),
                  (3,1,'Un trabajo de investigación','0',3.5,10,NULL),
                  (3,1,'Dos trabajos de investigación','0',7,10,NULL),
                  (3,1,'Tres trabajos de investigación','0',10,10,NULL),
                  (3,2,'Tesis o tesina para obtener título profesional','0',1,10,NULL),
                  (4,1,'Asistencia a clases','0',1.2,1.2,NULL),
                  (4,1,'Asistencia a reuniones de trabajo','0',1.2,1.2,NULL),
                  (4,1,'Cumplimiento en reuniones de trabajo','0',1.2,1.2,NULL),
                  (4,1,'Cumplimiento de tareas y entrega de actas','0',1.2,1.2,NULL),
                  (4,1,'Desempeño docente','0',1.2,1.2,NULL),
                  (5,1,'Personalidad, presencia y dominio del auditorio','0',1,1,NULL),
                  (5,1,'Conocimiento y dominio de la asignatura','0',3,3,NULL),
                  (5,1,'Capacidad de respuesta a preguntas del jurado','0',3,3,NULL),
                  (5,1,'Uso apropiado de recursos didácticos','0',1,1,NULL),
                  (6,1,'Secretario académico, director de escuela o jefe de laboratorio','1',0.2,5,NULL),
                  (6,1,'Jefatura de Departamento Académico','1',0.3,5,NULL),
                  (6,1,'Jefatura de Oficina Central o Instituto','1',0.3,5,NULL),
                  (6,1,'Decanato','1',0.5,5,NULL),
                  (6,1,'Vicerrectorado','1',0.8,5,NULL),
                  (6,1,'Rectorado','1',1,5,NULL),
                  (6,2,'Directivo u organizador de evento académico','0',0.5,2,NULL),
                  (7,1,'Preparación de módulos','0',1,3,NULL),
                  (7,1,'Preparación de un libro','0',3,3,NULL),
                  (8,1,'Nivel básico','2',1,3,NULL),
                  (8,1,'Nivel intermedio','2',2,3,NULL),
                  (8,1,'Nivel avanzado','2',3,3,NULL),
                  (9,2,'Patrocinador o copatrocinador de tesis sustentada','0',1,5,NULL),
                  (9,2,'Jurado de tesis','0',0.2,5,NULL),
                  (10,1,'Encuesta: de 55 a 65 puntos','0',2,2,NULL),
                  (10,1,'Encuesta: de 66 a 75 puntos','0',4,4,NULL),
                  (10,1,'Encuesta: de 76 a 85 puntos','0',6,6,NULL),
                  (10,1,'Encuesta: de 86 a 100 puntos','0',8,8,NULL),
                  (11,1,'Actividad de responsabilidad social universitaria','0',1,6,NULL)
                ) AS v(rubro,suborden,nombre,unidad,puntos,tope,bono)
                WHERE v.rubro = r.numero AND v.suborden = s.orden LOOP
                    INSERT INTO app.Item (
                        idSubRubro, unidad, descripcion, puntajePorUnidad, limiteAplicable, bonificacionPorUnidad
                    )
                    VALUES (sub_id, i.unidad, i.nombre, i.puntos, i.tope, i.bono);
                END LOOP;
            END LOOP;
        END LOOP;

        RAISE NOTICE 'Tabla de calificaciones registrada con id %.', tabla_id;
    ELSE
        RAISE NOTICE 'La tabla "%", versión %, ya existe (id %). No se duplicaron registros.', v_resolucion, v_version, tabla_id;
    END IF;

    IF (SELECT count(*) FROM app.Rubro WHERE idTablaCalificacion = tabla_id) <> 11
       OR (SELECT sum(puntajeMaximo) FROM app.Rubro WHERE idTablaCalificacion = tabla_id) <> 100 THEN
        RAISE EXCEPTION 'Catálogo de rubros incompleto para tabla id %: se requieren 11 rubros y suma máxima 100.', tabla_id;
    END IF;

    IF (SELECT count(*) FROM app.SubRubro sr
        JOIN app.Rubro rb ON rb.id = sr.idRubro
        WHERE rb.idTablaCalificacion = tabla_id) <> 18 THEN
        RAISE EXCEPTION 'Catálogo de subrubros incompleto para tabla id %: se requieren 18 subrubros.', tabla_id;
    END IF;

    IF (SELECT count(*) FROM app.Item it
        JOIN app.SubRubro sr ON sr.id = it.idSubRubro
        JOIN app.Rubro rb ON rb.id = sr.idRubro
        WHERE rb.idTablaCalificacion = tabla_id) <> 39 THEN
        RAISE EXCEPTION 'Catálogo de ítems incompleto para tabla id %: se requieren 39 ítems.', tabla_id;
    END IF;
END $$;

COMMIT;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Neon (High) | Fecha: 2026-11-25 14:32:00-05:00
