-- 04: CARGA DE LA TABLA DE CALIFICACIONES CONFIRMADA POR LA RESPONSABLE DE BD.
-- Catálogo aprobado: 11 rubros, 18 subrubros y 39 ítems. Requiere 00, 01, 02 y 03.
-- SQL puro: la transacción la administra el migrador; no requiere intervención manual.

DO $$
DECLARE
    v_resolucion TEXT := 'Resolución Nº 218-CU 2015';
    v_vigencia DATE := DATE '2015-04-15';
    tabla_id SMALLINT;
    rubro_id SMALLINT;
    sub_id SMALLINT;
    r RECORD;
    s RECORD;
    i RECORD;
BEGIN
    INSERT INTO app.TablaCalificaciones(resolucion, fechaEnVigencia, fechaCese, activa, puntajeMinimo)
    VALUES (v_resolucion, v_vigencia, NULL, TRUE, 55)
    RETURNING id INTO tabla_id;

    -- Rubro.modoAcumulacion: TRUE suma sus subrubros; FALSE toma el mayor.
    -- SubRubro.modoAcumulacion: TRUE suma sus ítems; FALSE toma el mayor.
    -- Un subrubro sin ítems se califica directamente; su modo se deja FALSE.
    -- Siempre se aplica el máximo correspondiente.
    -- Las reglas textuales documentan el catálogo: no son fórmulas ejecutables.
    
    -- RUBRO
    FOR r IN SELECT * FROM (VALUES
      (1,'GRADOS Y TÍTULOS',25,FALSE,'Se califica el grado académico más alto de manera excluyente.','','',''),
      (2,'ACTUALIZACIONES Y CAPACITACIONES',10,TRUE,'Aplicar las instrucciones de cada subrubro.','','',''),
      (3,'TRABAJOS DE INVESTIGACIÓN',10,TRUE,'Sumar el resultado del subrubro Trabajo de investigación y el de Tesis o tesinas, sin superar 10 puntos en el rubro. Los ítems de uno, dos y tres trabajos son excluyentes: se toma el mayor puntaje aplicable.','','Solo trabajos realizados desde que adquirió la categoría evaluada.',''),
      (4,'INFORMES DEL DEPARTAMENTO ACADÉMICO',6,TRUE,'El usuario informa el porcentaje de cumplimiento. El 100% otorga el máximo de cada criterio; para porcentajes menores, el puntaje queda a criterio de los miembros de la comisión, dentro del máximo del criterio.','','',''),
      (5,'CLASE MAGISTRAL Y ENTREVISTA PERSONAL',10,TRUE,'Una sola calificación por criterio, registrada por un miembro de la comisión; registrar autor y cambios en Auditoria. No se aplican promedios entre miembros.','','',''),
      (6,'CARGOS DIRECTIVOS O APOYO ADMINISTRATIVO',7,TRUE,'Aplicar las instrucciones de cada subrubro.','','',''),
      (7,'ELABORACIÓN DE MATERIALES DE ENSEÑANZA',3,TRUE,'Puntajes acumulativos hasta el máximo del rubro.','Módulos: disponibles en Biblioteca Central y Especializada; evaluación por pares del Departamento, ratificación del Consejo de Facultad y derivación al Instituto de Investigación para revisión y constancia.','',''),
      (8,'IDIOMAS',6,TRUE,'Por cada idioma tomar únicamente el nivel más alto acreditado y rechazar los certificados de niveles inferiores del mismo idioma. Máximo 3 puntos por idioma y 6 en total.','Certificación del Instituto de Idiomas UNP o institutos acreditados.','Idioma distinto al materno.',''),
      (9,'ASESORÍA A ALUMNOS',9,TRUE,'Aplicar las instrucciones de cada subrubro.','','',''),
      (10,'EVALUACIÓN DE LOS ALUMNOS',8,FALSE,'Ingresar expresamente el resultado de la encuesta. Un resultado inferior a 55 no otorga puntos. Para los intervalos definidos se asigna su puntaje. La falta de resultado no equivale a cero. El resultado se recibe decimal: 55 a menos de 66, 66 a menos de 76, 76 a menos de 86 y 86 hasta 100. No se calcula la encuesta de origen.','','Los intervalos son alternativas para un mismo resultado de encuesta.',''),
      (11,'RESPONSABILIDAD SOCIAL UNIVERSITARIA',6,TRUE,'Un punto por actividad.','','','')
    ) AS v(numero,nombre,maximo,acum,generales,documentacion,exclusion,bonificacion)
    LOOP
      INSERT INTO app.Rubro(idTablaCalificacion,numero,denominacion,puntajeMaximo,modoAcumulacion,instrucciones)
      VALUES(tabla_id,r.numero,r.nombre,r.maximo,r.acum,
        jsonb_build_object('instrucciones',jsonb_build_object('generales',r.generales,
        'documentacion',r.documentacion,'regla_exclusion',r.exclusion,'regla_bonificacion',r.bonificacion)))
      RETURNING id INTO rubro_id;

      -- SUBRUBRO.
      -- Las agrupaciones de los demás rubros siguen pendientes de revisión.
      FOR s IN SELECT * FROM (VALUES
        (1,1,'Título Profesional',15,FALSE,'','','',''),
        (1,2,'Grado de Maestro o Magíster',20,FALSE,'','','',''),
        (1,3,'Doctor',25,FALSE,'','','',''),
        (2,1,'Participación en eventos académicos',4,TRUE,'','',
          'Solo eventos obtenidos en la categoría evaluada.',
          'Adicionar 0.5 por evento extranjero O internacional; cumplir ambas condiciones no duplica el bono.'),
        (2,2,'Capacitaciones con nivel universitario',6,TRUE,
          'Exactamente tres meses corresponde al inciso b; el inciso c requiere más de tres meses y menos de un año académico. Semestres: máximo 3, incluida la bonificación.','',
          'Solo capacitaciones posteriores a la adquisición de la categoría evaluada.',
          'Adicionar 0.5 si se llevó en el extranjero e implica calificación en instituciones públicas o universidades acreditadas. La bonificación no puede superar el límite del ítem ni el máximo del subrubro.'),
        (3,1,'Trabajo de investigación',10,FALSE,'Tomar el mayor puntaje de los ítems a, b y c; no sumarlos. Tres o más trabajos otorgan 10 puntos.','','Solo trabajos realizados desde que adquirió la categoría evaluada.',''),
        (3,2,'Tesis o tesinas para obtener título profesional',10,TRUE,'Acumular los puntajes del ítem de tesis o tesinas, respetando el máximo de 10 del subrubro y del rubro.','','',''),
        (4,1,'Criterios del informe departamental',6,TRUE,'','','',''),
        (5,1,'Clase magistral',8,TRUE,'','','',''),
        (5,2,'Entrevista personal',2,FALSE,'Valoración directa del subrubro; no contiene ítems en el reglamento.','','',''),
        (6,1,'Desempeño de cargos directivos o de apoyo administrativo',5,TRUE,
          'Registrar la duración acreditada en meses. Puntaje = (meses acreditados / 12) por la tasa anual del ítem, respetando el máximo del subrubro. No calcular fracciones de mes a partir de días. Los períodos de cargos superpuestos se envían a observación.','',
          'Solo cargos ejercidos durante la categoría evaluada.',''),
        (6,2,'Organización de eventos académicos',2,TRUE,'','',
          'Solo eventos realizados durante la categoría evaluada.',''),
        (7,1,'Materiales de enseñanza',3,TRUE,'','','',''),
        (8,1,'Dominio de un idioma distinto al materno',6,TRUE,'Agrupar por idioma y tomar únicamente el nivel más alto acreditado; rechazar los certificados de niveles inferiores del mismo idioma. Máximo 3 por idioma.','','',''),
        (9,1,'Labor de consejería al 100%',4,FALSE,'Valoración directa del subrubro; no contiene ítems en el reglamento.',
          'Basta constancia del Jefe de Departamento; no exige acreditación adicional.','Se requiere cumplimiento del 100%.',''),
        (9,2,'Asesoría de tesis',5,TRUE,'','','',''),
        (10,1,'Resultados de encuesta estudiantil',8,FALSE,'','','',''),
        (11,1,'Actividades de responsabilidad social universitaria',6,TRUE,'','','','')
      ) AS v(rubro,orden,nombre,maximo,acum,generales,documentacion,exclusion,bonificacion)
      WHERE v.rubro=r.numero LOOP
        INSERT INTO app.SubRubro(idRubro,descripcion,orden,puntajeMaximo,modoAcumulacion,instrucciones)
        VALUES(rubro_id,s.nombre,s.orden,s.maximo,s.acum,
          jsonb_build_object('instrucciones',jsonb_build_object('generales',s.generales,
          'documentacion',s.documentacion,'regla_exclusion',s.exclusion,'regla_bonificacion',s.bonificacion)))
        RETURNING id INTO sub_id;

        -- Unidad: 0 unidades, 1 años, 2 idioma.
        -- En 2.2 solo los semestres tienen tope propio de 3 puntos.
        -- En criterios de valoración, puntajePorUnidad representa su máximo;
        -- no implica que validar el documento otorgue automáticamente ese máximo.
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
        WHERE v.rubro=r.numero AND v.suborden=s.orden LOOP
          INSERT INTO app.Item(idSubRubro,unidad,descripcion,puntajePorUnidad,limiteAplicable,bonificacionPorUnidad)
          VALUES(sub_id,i.unidad,i.nombre,i.puntos,i.tope,i.bono);
        END LOOP;
      END LOOP;
    END LOOP;
    IF (SELECT sum(puntajeMaximo) FROM app.Rubro WHERE idTablaCalificacion=tabla_id) <> 100
      OR (SELECT count(*) FROM app.Rubro WHERE idTablaCalificacion=tabla_id) <> 11 THEN
      RAISE EXCEPTION 'Catálogo incompleto: se requieren 11 rubros y máximo total 100.';
    END IF;
    RAISE NOTICE 'Tabla registrada con id %',tabla_id;
END $$;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-21 21:19:02-05:00
