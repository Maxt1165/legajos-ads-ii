-- PROPUESTA de registro y cálculo según Tabla_de_Calificaciones.md.
-- Instalar UNA VEZ, después de 01, 02 y 03, mediante psql:
-- psql -U postgres -d legajos -f 04_calculo_puntajes.sql
-- No modifica los archivos anteriores ni añade columnas a sus tablas.
-- Añade tablas auxiliares, procedimientos, funciones y triggers.
-- Instalación atómica; no cambia evaluaciones que no estén configuradas aquí.
\set ON_ERROR_STOP on
\encoding UTF8
\connect legajos
BEGIN;
SET LOCAL search_path TO public;

-- No se inventan resolución ni fecha de vigencia. Tras instalar, registrar la
-- versión real con CALL registrar_tabla_unp('resolución real', DATE 'AAAA-MM-DD');
-- El tercer parámetro permite cargar una versión histórica con fecha de cese.
-- Una versión sin cese es activa y debe respetar ux_tabla_activa del script 02.

CREATE TABLE ReglaCalculoItem (
    idItem SMALLINT PRIMARY KEY REFERENCES Item(id),
    codigo VARCHAR(40) NOT NULL,
    formula VARCHAR(20) NOT NULL CHECK (formula IN
        ('UNIDAD','UNICO','ANIOS','INVESTIGACION','VALORACION','ENCUESTA','IDIOMA','PRUEBA')),
    periodoCategoria BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE ConfiguracionCalculoEvaluacion (
    idEvaluacionLegajo INT PRIMARY KEY REFERENCES EvaluacionLegajo(id),
    idTablaCalificacion SMALLINT NOT NULL REFERENCES TablaCalificaciones(id),
    inicioCategoriaEvaluada DATE,
    rubrosSinMeritos SMALLINT[] NOT NULL DEFAULT '{}',
    CHECK (rubrosSinMeritos <@ ARRAY[1,2,3,4,5,6,7,8,9,10,11]::SMALLINT[]),
    CHECK (array_position(rubrosSinMeritos, NULL) IS NULL)
);
CREATE TABLE DatosCalculoMerito (
    idEvaluacionMerito INT PRIMARY KEY REFERENCES EvaluacionMerito(id),
    datos JSONB NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(datos) = 'object')
);

-- Carga los 11 rubros, sus subdivisiones y sus conceptos. Los subrubros de
-- rubros sin subdivisión expresa son agrupaciones técnicas, sin puntaje extra.
-- Convenio de ESTA propuesta: modoAcumulacion TRUE = suma; FALSE = máximo.
-- Unidad del modelo: 0 = unidades, 1 = años, 2 = idioma.
CREATE PROCEDURE registrar_tabla_unp(
    p_resolucion TEXT, p_vigencia DATE, p_cese DATE DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE
    tabla_id SMALLINT;
    rubro_id SMALLINT;
    subrubro_id SMALLINT;
    item_id SMALLINT;
    x RECORD;
BEGIN
    UPDATE ControlReglasImplementacion SET marca = NOT marca WHERE id;
    IF NULLIF(btrim(p_resolucion), '') IS NULL OR p_vigencia IS NULL THEN
        RAISE EXCEPTION 'Se requieren resolución y fecha de vigencia reales.';
    END IF;
    INSERT INTO TablaCalificaciones(resolucion,fechaEnVigencia,fechaCese,activa,puntajeMinimo)
    VALUES(p_resolucion,p_vigencia,p_cese,p_cese IS NULL,55) RETURNING id INTO tabla_id;
    FOR x IN SELECT * FROM (VALUES
        (1,'Grados y títulos',25,FALSE),
        (2,'Actualizaciones y capacitaciones',10,TRUE),
        (3,'Trabajos de investigación',10,TRUE),
        (4,'Informes del Departamento Académico',6,TRUE),
        (5,'Clase magistral y entrevista personal',10,TRUE),
        (6,'Cargos directivos o apoyo administrativo',7,TRUE),
        (7,'Elaboración de materiales de enseñanza',3,TRUE),
        (8,'Idiomas',6,TRUE), (9,'Asesoría a alumnos',9,TRUE),
        (10,'Evaluación de los alumnos',8,FALSE),
        (11,'Responsabilidad social universitaria',6,TRUE)
    ) AS v(numero,nombre,maximo,acumulativo) LOOP
        INSERT INTO Rubro(idTablaCalificacion,numero,denominacion,puntajeMaximo,modoAcumulacion,instrucciones)
        VALUES(tabla_id,x.numero,x.nombre,x.maximo,x.acumulativo,
            '{"fuente":"Tabla_de_Calificaciones.md","motor":"UNP_04_v1"}')
        RETURNING id INTO rubro_id;
    END LOOP;
    FOR x IN SELECT * FROM (VALUES
        (1,1,'Grados y títulos',25,FALSE),
        (2,1,'Participación en eventos académicos',4,TRUE),
        (2,2,'Capacitaciones con nivel universitario',6,TRUE),
        (3,1,'Producción de investigación',10,TRUE),
        (4,1,'Criterios del informe departamental',6,TRUE),
        (5,1,'Clase magistral',8,TRUE), (5,2,'Entrevista personal',2,TRUE),
        (6,1,'Desempeño de cargos',5,TRUE), (6,2,'Organización de eventos',2,TRUE),
        (7,1,'Materiales de enseñanza',3,TRUE), (8,1,'Idiomas acreditados',6,TRUE),
        (9,1,'Consejería',4,TRUE), (9,2,'Asesoría de tesis',5,TRUE),
        (10,1,'Encuesta estudiantil',8,FALSE), (11,1,'Actividades de responsabilidad social',6,TRUE)
    ) AS v(rubro,orden,nombre,maximo,acumulativo) LOOP
        SELECT id INTO rubro_id FROM Rubro WHERE idTablaCalificacion=tabla_id AND numero=x.rubro;
        INSERT INTO SubRubro(idRubro,descripcion,orden,puntajeMaximo,modoAcumulacion)
        VALUES(rubro_id,x.nombre,x.orden,x.maximo,x.acumulativo);
    END LOOP;
    FOR x IN SELECT * FROM (VALUES
        -- rubro, subrubro, código, descripción, unidad, tasa, tope del concepto,
        -- bonificación por unidad, fórmula, exige categoría evaluada.
        (1,1,'TITULO','Título profesional','0',15,15,0,'UNICO',FALSE),
        (1,1,'MAESTRIA','Maestro o Magíster','0',20,20,0,'UNICO',FALSE),
        (1,1,'DOCTOR','Doctor','0',25,25,0,'UNICO',FALSE),
        (2,1,'PANELISTA','Panelista o moderador','0',0.7,4,0.5,'UNIDAD',TRUE),
        (2,1,'PONENTE','Ponente','0',1,4,0.5,'UNIDAD',TRUE),
        (2,2,'CAP_MENOS_40H','Menos de cuarenta horas','0',0.3,6,0.5,'UNIDAD',TRUE),
        (2,2,'CAP_40H_3M','Cuarenta horas hasta tres meses','0',0.5,6,0.5,'UNIDAD',TRUE),
        (2,2,'CAP_3M_1A','Tres meses a menos de un año académico','0',1,6,0.5,'UNIDAD',TRUE),
        (2,2,'CAP_MAS_1A','Más de un año académico','0',1.5,6,0.5,'UNIDAD',TRUE),
        (2,2,'SEMESTRE','Semestre concluido de maestría o doctorado','0',0.5,3,0.5,'UNIDAD',TRUE),
        (3,1,'INVESTIGACION','Trabajos de investigación por tramos','0',3.5,10,0,'INVESTIGACION',TRUE),
        (3,1,'TESINA','Tesis o tesina para título profesional','0',1,10,0,'UNIDAD',TRUE),
        (4,1,'ASISTENCIA_CLASES','Asistencia a clases','0',1.2,1.2,0,'VALORACION',FALSE),
        (4,1,'ASISTENCIA_REUNIONES','Asistencia a reuniones de trabajo','0',1.2,1.2,0,'VALORACION',FALSE),
        (4,1,'CUMPLIMIENTO_REUNIONES','Cumplimiento en reuniones de trabajo','0',1.2,1.2,0,'VALORACION',FALSE),
        (4,1,'TAREAS_ACTAS','Cumplimiento de tareas y entrega de actas','0',1.2,1.2,0,'VALORACION',FALSE),
        (4,1,'DESEMPENO','Desempeño docente','0',1.2,1.2,0,'VALORACION',FALSE),
        (5,1,'CLASE_PERSONALIDAD','Personalidad, presencia y dominio del auditorio','0',1,1,0,'PRUEBA',FALSE),
        (5,1,'CLASE_CONOCIMIENTO','Conocimiento y dominio de la asignatura','0',3,3,0,'PRUEBA',FALSE),
        (5,1,'CLASE_RESPUESTA','Respuesta a preguntas del jurado','0',3,3,0,'PRUEBA',FALSE),
        (5,1,'CLASE_RECURSOS','Uso apropiado de recursos didácticos','0',1,1,0,'PRUEBA',FALSE),
        (5,2,'ENTREVISTA','Entrevista personal','0',2,2,0,'PRUEBA',FALSE),
        (6,1,'SECRETARIA_DIRECCION','Secretaría académica, dirección de escuela o jefatura de laboratorio','1',0.2,5,0,'ANIOS',TRUE),
        (6,1,'JEFATURA_DEPARTAMENTO','Jefatura de Departamento Académico','1',0.3,5,0,'ANIOS',TRUE),
        (6,1,'JEFATURA_OFICINA','Jefatura de Oficina Central o Instituto','1',0.3,5,0,'ANIOS',TRUE),
        (6,1,'DECANATO','Decanato','1',0.5,5,0,'ANIOS',TRUE),
        (6,1,'VICERRECTORADO','Vicerrectorado','1',0.8,5,0,'ANIOS',TRUE),
        (6,1,'RECTORADO','Rectorado','1',1,5,0,'ANIOS',TRUE),
        (6,2,'ORGANIZADOR','Directivo u organizador de eventos académicos','0',0.5,2,0,'UNIDAD',TRUE),
        (7,1,'MODULO','Módulo de enseñanza','0',1,3,0,'UNIDAD',FALSE),
        (7,1,'LIBRO','Libro de enseñanza','0',3,3,0,'UNIDAD',FALSE),
        (8,1,'IDIOMA_BASICO','Idioma: nivel básico','2',1,1,0,'IDIOMA',FALSE),
        (8,1,'IDIOMA_INTERMEDIO','Idioma: nivel intermedio','2',2,2,0,'IDIOMA',FALSE),
        (8,1,'IDIOMA_AVANZADO','Idioma: nivel avanzado','2',3,3,0,'IDIOMA',FALSE),
        (9,1,'CONSEJERIA','Consejería al cien por ciento','0',4,4,0,'UNICO',FALSE),
        (9,2,'PATROCINADOR','Patrocinador o copatrocinador de tesis sustentada','0',1,5,0,'UNIDAD',FALSE),
        (9,2,'JURADO','Jurado de tesis','0',0.2,5,0,'UNIDAD',FALSE),
        (10,1,'ENCUESTA','Resultado de encuesta estudiantil','0',0,8,0,'ENCUESTA',FALSE),
        (11,1,'RESPONSABILIDAD','Actividad de responsabilidad social universitaria','0',1,6,0,'UNIDAD',FALSE)
    ) AS v(rubro,subrubro,codigo,descripcion,unidad,tasa,tope,bono,formula,periodo) LOOP
        SELECT s.id INTO subrubro_id FROM SubRubro s JOIN Rubro r ON r.id=s.idRubro
        WHERE r.idTablaCalificacion=tabla_id AND r.numero=x.rubro AND s.orden=x.subrubro;
        INSERT INTO Item(idSubRubro,unidad,descripcion,puntajePorUnidad,limiteAplicable,bonificacionPorUnidad)
        VALUES(subrubro_id,x.unidad,x.descripcion,x.tasa,x.tope,x.bono) RETURNING id INTO item_id;
        INSERT INTO ReglaCalculoItem VALUES(item_id,x.codigo,x.formula,x.periodo);
    END LOOP;
    RAISE NOTICE 'Tabla UNP registrada con id %. Máximo 100; mínimo 55.', tabla_id;
END;
$$;

-- Calcula una calificación individual sin alterar su historial de ajustes.
-- datos JSON: acreditado, extranjero, internacional, institucionCalificada,
-- aniosAcreditados, idioma, puntajeComision, encuesta, cumplimiento,
-- requisitosModulo, tesisSustentada, constanciaConsejeria.
-- "acreditado": true significa que la comisión verificó las condiciones del
-- concepto (incluidos idioma no materno e institución certificadora). No es
-- una verificación automática de archivos o de la autenticidad de evidencia.
CREATE FUNCTION puntaje_teorico_unp(p_merito INT)
RETURNS TABLE(puntos NUMERIC, bono BOOLEAN)
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE m RECORD; q NUMERIC; v NUMERIC; extranjero BOOLEAN; internacional BOOLEAN;
BEGIN
    SELECT e.*, d.datos, i.puntajePorUnidad AS tasa, i.limiteAplicable AS tope,
        i.bonificacionPorUnidad AS adicional, g.codigo, g.formula, g.periodoCategoria,
        r.numero AS rubro, s.orden AS subrubro, c.inicioCategoriaEvaluada,
        r.idTablaCalificacion AS tabla_item, c.idTablaCalificacion AS tabla_evaluacion,
        rm.fechaMerito
    INTO m FROM EvaluacionMerito e
    JOIN DatosCalculoMerito d ON d.idEvaluacionMerito=e.id
    JOIN PresentacionMerito p ON p.id=e.idPresentacionM
    JOIN RegistroMerito rm ON rm.id=p.idRegistroMerito
    JOIN Item i ON i.id=p.idItem JOIN ReglaCalculoItem g ON g.idItem=i.id
    JOIN SubRubro s ON s.id=i.idSubRubro JOIN Rubro r ON r.id=s.idRubro
    JOIN ConfiguracionCalculoEvaluacion c ON c.idEvaluacionLegajo=e.idEvaluacionLegajo
    WHERE e.id=p_merito;
    IF NOT FOUND THEN RAISE EXCEPTION 'Mérito %: faltan configuración, ítem o datos de cálculo.',p_merito; END IF;
    IF m.tabla_item <> m.tabla_evaluacion OR m.formula='PRUEBA' THEN
        RAISE EXCEPTION 'El ítem del mérito % no pertenece a la tabla aplicable o es una prueba.',p_merito;
    END IF;
    q := m.cantidadAcreditada;
    IF q IS NULL THEN RAISE EXCEPTION 'Falta cantidad acreditada para el mérito %.',p_merito; END IF;
    puntos := 0; bono := FALSE;
    IF q=0 THEN RETURN NEXT; RETURN; END IF;
    IF m.datos->'acreditado' IS DISTINCT FROM 'true'::JSONB THEN
        RAISE EXCEPTION 'Mérito %: la comisión debe confirmar acreditado=true.',p_merito;
    END IF;
    IF m.periodoCategoria AND (m.inicioCategoriaEvaluada IS NULL
        OR m.fechaMerito < m.inicioCategoriaEvaluada
        OR (m.rubro=2 AND m.subrubro=2 AND m.fechaMerito=m.inicioCategoriaEvaluada)) THEN
        RAISE EXCEPTION 'Mérito % fuera de la categoría evaluada o sin fecha de inicio de categoría.',p_merito;
    END IF;
    extranjero := COALESCE((m.datos->>'extranjero')::BOOLEAN,FALSE);
    internacional := COALESCE((m.datos->>'internacional')::BOOLEAN,FALSE);
    IF m.rubro=2 AND m.subrubro=1 THEN bono := extranjero OR internacional;
    ELSIF m.rubro=2 AND m.subrubro=2 THEN
        bono := extranjero AND COALESCE((m.datos->>'institucionCalificada')::BOOLEAN,FALSE);
    END IF;
    IF m.codigo='SEMESTRE' AND bono THEN
        RAISE EXCEPTION 'Pendiente de criterio: interacción de bonificación extranjera y tope de semestres.';
    END IF;
    CASE m.formula
    WHEN 'UNIDAD' THEN puntos := q*(m.tasa + CASE WHEN bono THEN m.adicional ELSE 0 END);
    WHEN 'UNICO' THEN
        IF q<>1 THEN RAISE EXCEPTION 'El concepto % se registra una sola vez, con cantidad 1.',m.codigo; END IF;
        puntos := m.tasa;
    WHEN 'INVESTIGACION' THEN
        IF q>3 THEN RAISE EXCEPTION 'Más de tres investigaciones requiere criterio normativo explícito.'; END IF;
        puntos := CASE q WHEN 1 THEN 3.5 WHEN 2 THEN 7 WHEN 3 THEN 10 END;
    WHEN 'ANIOS' THEN
        v := (m.datos->>'aniosAcreditados')::NUMERIC;
        IF v IS NULL OR v<0 OR q<>1 THEN
            RAISE EXCEPTION 'Registrar un cargo por mérito (cantidad 1) y aniosAcreditados no negativos.';
        END IF;
        -- La comisión aporta años/fracciones ya acreditados. No se inventa
        -- denominador de días ni se resuelve simultaneidad de cargos.
        puntos := v*m.tasa;
    WHEN 'VALORACION' THEN
        IF q<>1 THEN RAISE EXCEPTION 'Registrar una valoración por criterio departamental.'; END IF;
        IF (m.datos->>'cumplimiento')::NUMERIC=100 THEN puntos:=m.tope;
        ELSE
            puntos := (m.datos->>'puntajeComision')::NUMERIC;
            IF puntos IS NULL THEN RAISE EXCEPTION 'Se requiere puntajeComision: no hay fórmula para cumplimiento menor a 100%%.'; END IF;
        END IF;
    WHEN 'ENCUESTA' THEN
        v := (m.datos->>'encuesta')::NUMERIC;
        IF q<>1 OR v IS NULL OR v<>trunc(v) OR v<55 OR v>100 THEN
            RAISE EXCEPTION 'Encuesta: registrar un resultado entero de 55 a 100; los demás casos no están definidos.';
        END IF;
        puntos := CASE WHEN v<=65 THEN 2 WHEN v<=75 THEN 4 WHEN v<=85 THEN 6 ELSE 8 END;
    WHEN 'IDIOMA' THEN
        IF q<>1 OR NULLIF(btrim(m.datos->>'idioma'),'') IS NULL THEN
            RAISE EXCEPTION 'Registrar un idioma por mérito, con su código normalizado (por ejemplo en, fr).';
        END IF;
        puntos := m.tasa;
    ELSE RAISE EXCEPTION 'Fórmula no admitida para un mérito: %.',m.formula;
    END CASE;
    IF m.codigo='CONSEJERIA' AND ((m.datos->>'cumplimiento')::NUMERIC IS DISTINCT FROM 100
        OR m.datos->'constanciaConsejeria' IS DISTINCT FROM 'true'::JSONB) THEN
        RAISE EXCEPTION 'Consejería requiere cumplimiento=100 y constanciaConsejeria=true.';
    END IF;
    IF m.codigo='MODULO' AND m.datos->'requisitosModulo' IS DISTINCT FROM 'true'::JSONB THEN
        RAISE EXCEPTION 'Confirmar requisitosModulo=true tras verificar el circuito documental del módulo.';
    END IF;
    IF m.codigo='PATROCINADOR' AND m.datos->'tesisSustentada' IS DISTINCT FROM 'true'::JSONB THEN
        RAISE EXCEPTION 'Patrocinio requiere tesisSustentada=true.';
    END IF;
    IF puntos IS NULL OR puntos<0 OR (m.formula='VALORACION' AND puntos>m.tope) THEN
        RAISE EXCEPTION 'Puntaje no válido para el concepto %.',m.codigo;
    END IF;
    -- Conserva hasta tres decimales SIN redondear hacia arriba. El esquema 01
    -- usa DECIMAL(...,3); se trunca antes de asignar para no alcanzar 55 por redondeo.
    puntos := trunc(least(puntos,m.tope),3);
    RETURN NEXT;
END;
$$;

-- API para registrar/calificar un mérito. Debe existir su PresentacionMerito.
-- Para rechazar un mérito: cantidad 0; no se convierte una ambigüedad en cero.
-- No sustituir una calificación con ajustes: insertar otro AjustePuntaje.
CREATE PROCEDURE registrar_puntaje_merito(
    p_evaluacion INT, p_presentacion INT, p_cantidad SMALLINT, p_datos JSONB
) LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE merito_id INT; calculo RECORD;
BEGIN
    UPDATE ControlReglasImplementacion SET marca=NOT marca WHERE id;
    SELECT id INTO merito_id FROM EvaluacionMerito
    WHERE idEvaluacionLegajo=p_evaluacion AND idPresentacionM=p_presentacion FOR UPDATE;
    IF EXISTS(SELECT 1 FROM AjustePuntaje WHERE idEvalMerito=merito_id) THEN
        RAISE EXCEPTION 'La calificación tiene ajustes; conservar su historial y registrar un nuevo ajuste.';
    END IF;
    INSERT INTO EvaluacionMerito(idEvaluacionLegajo,idPresentacionM,cantidadAcreditada)
    VALUES(p_evaluacion,p_presentacion,p_cantidad)
    ON CONFLICT(idEvaluacionLegajo,idPresentacionM) DO UPDATE
    SET cantidadAcreditada=EXCLUDED.cantidadAcreditada,fechaEvaluacion=NULL
    RETURNING id INTO merito_id;
    INSERT INTO DatosCalculoMerito VALUES(merito_id,p_datos)
    ON CONFLICT(idEvaluacionMerito) DO UPDATE SET datos=EXCLUDED.datos;
    SELECT * INTO calculo FROM puntaje_teorico_unp(merito_id);
    UPDATE EvaluacionMerito SET puntajeCalculado=calculo.puntos,puntajeAsignado=calculo.puntos,
        aplicaBonificacion=calculo.bono,fechaEvaluacion=date_trunc('second',clock_timestamp())
    WHERE id=merito_id;
END;
$$;

-- Reconstruye resultados derivados SIN sobreescribir puntajeAsignado ni los
-- ajustes. Los topes se aplican por concepto, idioma, subrubro y rubro.
CREATE FUNCTION recalcular_evaluacion_unp(p_evaluacion INT) RETURNS void
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE c RECORD; e RECORD; m RECORD; t RECORD; suma NUMERIC; desglose JSON;
    completos BOOLEAN; pendientes BOOLEAN; valor NUMERIC; b BOOLEAN;
BEGIN
    SELECT * INTO c FROM ConfiguracionCalculoEvaluacion WHERE idEvaluacionLegajo=p_evaluacion;
    IF NOT FOUND THEN RETURN; END IF;
    SELECT * INTO e FROM EvaluacionLegajo WHERE id=p_evaluacion FOR UPDATE;
    IF (SELECT count(*) FROM Rubro WHERE idTablaCalificacion=c.idTablaCalificacion
        AND instrucciones->>'motor'='UNP_04_v1')<>11 THEN
        RAISE EXCEPTION 'La evaluación % requiere una tabla cargada mediante registrar_tabla_unp.',p_evaluacion;
    END IF;
    FOR m IN SELECT em.*,i.limiteAplicable AS tope,g.formula
        FROM EvaluacionMerito em LEFT JOIN PresentacionMerito pm ON pm.id=em.idPresentacionM
        LEFT JOIN Item i ON i.id=pm.idItem LEFT JOIN ReglaCalculoItem g ON g.idItem=i.id
        WHERE em.idEvaluacionLegajo=p_evaluacion AND em.fechaEvaluacion IS NOT NULL LOOP
        SELECT puntos,bono INTO valor,b FROM puntaje_teorico_unp(m.id);
        IF m.puntajeCalculado IS DISTINCT FROM valor OR m.aplicaBonificacion IS DISTINCT FROM b
           OR m.puntajeAsignado IS NULL OR m.puntajeAsignado<0 OR m.puntajeAsignado>m.tope
           OR (m.formula<>'VALORACION' AND m.puntajeAsignado>valor)
           OR (m.cantidadAcreditada=0 AND m.puntajeAsignado<>0) THEN
            RAISE EXCEPTION 'Mérito %: cálculo inconsistente o ajuste fuera del máximo. Usar registrar_puntaje_merito.',m.id;
        END IF;
    END LOOP;
    -- No sumar tesis/tesinas con tramos de investigación sin criterio aprobado.
    SELECT COALESCE(sum(em.cantidadAcreditada) FILTER(WHERE g.codigo='INVESTIGACION'),0) AS investigaciones,
        COALESCE(sum(em.puntajeAsignado) FILTER(WHERE g.codigo='TESINA'),0) AS tesis
    INTO t FROM EvaluacionMerito em JOIN PresentacionMerito pm ON pm.id=em.idPresentacionM
    JOIN ReglaCalculoItem g ON g.idItem=pm.idItem
    WHERE em.idEvaluacionLegajo=p_evaluacion AND em.fechaEvaluacion IS NOT NULL;
    IF t.investigaciones>3 OR (t.investigaciones>0 AND t.tesis>0) THEN
        RAISE EXCEPTION 'Investigación: falta criterio para más de tres trabajos o para combinar trabajos con tesis/tesinas.';
    END IF;
    IF EXISTS(SELECT 1 FROM EvaluacionMerito em JOIN PresentacionMerito pm ON pm.id=em.idPresentacionM
        JOIN ReglaCalculoItem g ON g.idItem=pm.idItem
        WHERE em.idEvaluacionLegajo=p_evaluacion AND em.fechaEvaluacion IS NOT NULL
          AND g.formula IN ('VALORACION','ENCUESTA') GROUP BY pm.idItem HAVING count(*)>1) THEN
        RAISE EXCEPTION 'Registrar una sola valoración por criterio departamental y una sola encuesta consolidada.';
    END IF;
    IF EXISTS(SELECT 1 FROM EvaluacionPrueba WHERE idEvaluacionLegajo=p_evaluacion
        GROUP BY denominacion HAVING count(*)>1) THEN
        RAISE EXCEPTION 'No duplicar clase magistral ni entrevista dentro de la misma evaluación.';
    END IF;
    IF EXISTS(SELECT 1 FROM EvaluacionMerito em JOIN PresentacionMerito pm ON pm.id=em.idPresentacionM
        JOIN Item i ON i.id=pm.idItem JOIN SubRubro s ON s.id=i.idSubRubro JOIN Rubro r ON r.id=s.idRubro
        WHERE em.idEvaluacionLegajo=p_evaluacion AND em.puntajeAsignado>0 AND r.numero=ANY(c.rubrosSinMeritos))
       OR (5=ANY(c.rubrosSinMeritos) AND EXISTS(SELECT 1 FROM PruebaEvaluacionDetalle d
           JOIN EvaluacionPrueba p ON p.id=d.idPruebaEvaluacion WHERE p.idEvaluacionLegajo=p_evaluacion AND d.puntaje>0)) THEN
        RAISE EXCEPTION 'Un rubro con puntajes positivos no puede declararse sin méritos.';
    END IF;
    FOR m IN SELECT d.*,p.denominacion AS prueba,i.limiteAplicable AS tope,
        r.idTablaCalificacion AS tabla,r.numero,s.orden,g.formula
        FROM PruebaEvaluacionDetalle d JOIN EvaluacionPrueba p ON p.id=d.idPruebaEvaluacion
        LEFT JOIN Item i ON i.id=d.idItem LEFT JOIN ReglaCalculoItem g ON g.idItem=i.id
        LEFT JOIN SubRubro s ON s.id=i.idSubRubro LEFT JOIN Rubro r ON r.id=s.idRubro
        WHERE p.idEvaluacionLegajo=p_evaluacion LOOP
        IF m.formula IS DISTINCT FROM 'PRUEBA' OR m.tabla<>c.idTablaCalificacion
            OR m.numero<>5 OR m.prueba<>(CASE m.orden WHEN 1 THEN 'CLASE MAGISTRAL' ELSE 'ENTREVISTA PERSONAL' END)
            OR m.puntaje<0 OR m.puntaje>m.tope THEN
            RAISE EXCEPTION 'Detalle %: usar el ítem de prueba correcto y respetar su máximo.',m.id;
        END IF;
    END LOOP;
    IF EXISTS(SELECT 1 FROM PruebaEvaluacionDetalle d JOIN EvaluacionPrueba p ON p.id=d.idPruebaEvaluacion
        WHERE p.idEvaluacionLegajo=p_evaluacion GROUP BY d.idPruebaEvaluacion,d.idItem HAVING count(*)>1) THEN
        RAISE EXCEPTION 'Un criterio de prueba no puede calificarse dos veces.';
    END IF;
    -- La clase requiere sus cuatro criterios; entrevista requiere su único ítem.
    UPDATE EvaluacionPrueba p SET puntajeTotal=x.total
    FROM (SELECT p2.id,CASE WHEN count(d.id) = CASE p2.denominacion WHEN 'CLASE MAGISTRAL' THEN 4 ELSE 1 END
        AND bool_and(d.fechaRegistro IS NOT NULL AND d.puntaje IS NOT NULL)
        THEN sum(d.puntaje) ELSE NULL END AS total
        FROM EvaluacionPrueba p2 LEFT JOIN PruebaEvaluacionDetalle d ON d.idPruebaEvaluacion=p2.id
        WHERE p2.idEvaluacionLegajo=p_evaluacion GROUP BY p2.id) x
    WHERE p.id=x.id AND p.puntajeTotal IS DISTINCT FROM x.total;
    SELECT EXISTS(SELECT 1 FROM EvaluacionMerito WHERE idEvaluacionLegajo=p_evaluacion AND fechaEvaluacion IS NULL)
        OR EXISTS(SELECT 1 FROM EvaluacionPrueba WHERE idEvaluacionLegajo=p_evaluacion AND puntajeTotal IS NULL)
    INTO pendientes;
    WITH entradas AS (
        SELECT s.id AS sub_id,r.id AS rubro_id,pm.idItem,
            CASE WHEN g.formula='IDIOMA' THEN lower(btrim(dm.datos->>'idioma')) ELSE '' END AS idioma,
            em.puntajeAsignado AS puntos
        FROM EvaluacionMerito em JOIN PresentacionMerito pm ON pm.id=em.idPresentacionM
        JOIN Item i ON i.id=pm.idItem JOIN ReglaCalculoItem g ON g.idItem=i.id
        JOIN SubRubro s ON s.id=i.idSubRubro JOIN Rubro r ON r.id=s.idRubro
        JOIN DatosCalculoMerito dm ON dm.idEvaluacionMerito=em.id
        WHERE em.idEvaluacionLegajo=p_evaluacion AND em.fechaEvaluacion IS NOT NULL
        UNION ALL
        SELECT s.id,r.id,d.idItem,'',d.puntaje FROM PruebaEvaluacionDetalle d
        JOIN EvaluacionPrueba p ON p.id=d.idPruebaEvaluacion JOIN Item i ON i.id=d.idItem
        JOIN SubRubro s ON s.id=i.idSubRubro JOIN Rubro r ON r.id=s.idRubro
        WHERE p.idEvaluacionLegajo=p_evaluacion AND p.puntajeTotal IS NOT NULL
    ), por_concepto AS (
        SELECT sub_id,rubro_id,idioma,least(CASE WHEN max(g.formula) IN ('UNICO','IDIOMA')
            THEN max(a.puntos) ELSE sum(a.puntos) END,max(i.limiteAplicable)) AS puntos
        FROM entradas a JOIN Item i ON i.id=a.idItem JOIN ReglaCalculoItem g ON g.idItem=i.id
        GROUP BY sub_id,rubro_id,a.idItem,idioma
    ), por_idioma AS (
        SELECT sub_id,rubro_id,least(3,max(puntos)) AS puntos
        FROM por_concepto WHERE idioma<>'' GROUP BY sub_id,rubro_id,idioma
        UNION ALL
        SELECT sub_id,rubro_id,puntos FROM por_concepto WHERE idioma=''
    ), por_subrubro AS (
        SELECT s.idRubro,least(s.puntajeMaximo,CASE WHEN s.modoAcumulacion
            THEN sum(a.puntos) ELSE max(a.puntos) END) AS puntos
        FROM por_idioma a JOIN SubRubro s ON s.id=a.sub_id GROUP BY s.id
    ), por_rubro AS (
        SELECT r.numero,least(r.puntajeMaximo,COALESCE(CASE WHEN r.modoAcumulacion
            THEN sum(a.puntos) ELSE max(a.puntos) END,0)) AS puntos,
            ((count(a.idRubro)>0
              AND (r.numero<>4 OR (SELECT count(DISTINCT pm.idItem)
                  FROM EvaluacionMerito em JOIN PresentacionMerito pm ON pm.id=em.idPresentacionM
                  JOIN Item i ON i.id=pm.idItem JOIN SubRubro s ON s.id=i.idSubRubro
                  WHERE em.idEvaluacionLegajo=p_evaluacion AND em.fechaEvaluacion IS NOT NULL
                    AND s.idRubro=r.id)=5)
              AND (r.numero<>5 OR (SELECT count(*) FROM EvaluacionPrueba ep
                  WHERE ep.idEvaluacionLegajo=p_evaluacion AND ep.puntajeTotal IS NOT NULL)=2))
             OR r.numero=ANY(c.rubrosSinMeritos)) AS completo
        FROM Rubro r LEFT JOIN por_subrubro a ON a.idRubro=r.id
        WHERE r.idTablaCalificacion=c.idTablaCalificacion GROUP BY r.id
    ) SELECT sum(puntos),json_object_agg(numero,puntos ORDER BY numero),bool_and(completo)
        INTO suma,desglose,completos FROM por_rubro;
    completos := completos AND NOT pendientes;
    -- Cero en un rubro ausente es SOLO parcial; no se declara cumpleMinimo
    -- hasta que cada rubro tenga resultado o declaración explícita sin méritos.
    IF e.fechaConclusion IS NOT NULL AND NOT completos THEN
        RAISE EXCEPTION 'No concluir la evaluación %: faltan rubros o resultados pendientes.',p_evaluacion;
    END IF;
    SELECT CASE WHEN completos THEN suma>=puntajeMinimo ELSE NULL END INTO b
    FROM TablaCalificaciones WHERE id=c.idTablaCalificacion;
    UPDATE EvaluacionLegajo SET puntajeTotal=suma,puntajePorRubro=desglose,cumpleMinimo=b
    WHERE id=p_evaluacion AND (puntajeTotal,puntajePorRubro::JSONB,cumpleMinimo)
        IS DISTINCT FROM (suma,desglose::JSONB,b);
END;
$$;

-- El cálculo total se ejecuta al COMMIT; los cambios en AjustePuntaje del
-- script 03 quedan incluidos porque actualizan EvaluacionMerito o el detalle.
-- Se revisan todas las evaluaciones configuradas, incluyendo cambios de padres.
CREATE FUNCTION actualizar_puntajes_unp() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE evaluacion_id INT;
BEGIN
    FOR evaluacion_id IN SELECT idEvaluacionLegajo FROM ConfiguracionCalculoEvaluacion ORDER BY 1 LOOP
        PERFORM recalcular_evaluacion_unp(evaluacion_id);
    END LOOP;
    RETURN NULL;
END;
$$;
DO $$ DECLARE tabla TEXT;
BEGIN
    FOREACH tabla IN ARRAY ARRAY['configuracioncalculoevaluacion','datoscalculomerito',
        'evaluacionmerito','presentacionmerito','registromerito','evaluacionlegajo',
        'evaluacionprueba','pruebaevaluaciondetalle'] LOOP
        -- Las tablas del script 01 ya tienen el bloqueo del script 03.
        IF tabla IN ('configuracioncalculoevaluacion','datoscalculomerito') THEN
            EXECUTE format('CREATE TRIGGER trg_bloquear_calculo BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON %I '
                'FOR EACH STATEMENT EXECUTE FUNCTION bloquear_reglas_implementacion()',tabla);
        END IF;
        EXECUTE format('CREATE CONSTRAINT TRIGGER ct_actualizar_puntajes AFTER INSERT OR UPDATE OR DELETE ON %I '
            'DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION actualizar_puntajes_unp()',tabla);
    END LOOP;
END $$;

-- Congelar el catálogo una vez asociado a una evaluación evita cambiar la
-- fórmula de resultados históricos. Para nuevas reglas, registrar otra versión.
CREATE FUNCTION proteger_catalogo_unp() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE tabla_id SMALLINT; fila JSONB;
BEGIN
    UPDATE ControlReglasImplementacion SET marca=NOT marca WHERE id;
    fila := CASE WHEN TG_OP='DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;
    IF TG_TABLE_NAME='tablacalificaciones' THEN tabla_id := (fila->>'id')::SMALLINT;
    ELSIF TG_TABLE_NAME='rubro' THEN tabla_id := (fila->>'idtablacalificacion')::SMALLINT;
    ELSIF TG_TABLE_NAME='subrubro' THEN
        SELECT idTablaCalificacion INTO tabla_id FROM Rubro WHERE id=(fila->>'idrubro')::SMALLINT;
    ELSE
        SELECT r.idTablaCalificacion INTO tabla_id FROM Rubro r JOIN SubRubro s ON s.idRubro=r.id
        WHERE s.id=CASE WHEN TG_TABLE_NAME='item' THEN (fila->>'idsubrubro')::SMALLINT ELSE
            (SELECT idSubRubro FROM Item WHERE id=(fila->>'iditem')::SMALLINT) END;
    END IF;
    -- En UPDATE comprobar también la versión anterior (no permitir mover filas
    -- de una versión congelada hacia otra para eludir el control).
    IF TG_OP='UPDATE' THEN
        IF (to_jsonb(OLD)->>'id') IS DISTINCT FROM (fila->>'id')
            OR (TG_TABLE_NAME='reglacalculoitem' AND (to_jsonb(OLD)->>'iditem') IS DISTINCT FROM (fila->>'iditem')) THEN
            RAISE EXCEPTION 'No cambiar identificadores del catálogo.';
        ELSIF TG_TABLE_NAME='rubro' AND (to_jsonb(OLD)->>'idtablacalificacion') IS DISTINCT FROM (fila->>'idtablacalificacion') THEN
            RAISE EXCEPTION 'No mover rubros entre versiones; registrar una nueva versión.';
        ELSIF TG_TABLE_NAME='subrubro' AND (to_jsonb(OLD)->>'idrubro') IS DISTINCT FROM (fila->>'idrubro') THEN
            RAISE EXCEPTION 'No mover subrubros entre rubros.';
        ELSIF TG_TABLE_NAME='item' AND (to_jsonb(OLD)->>'idsubrubro') IS DISTINCT FROM (fila->>'idsubrubro') THEN
            RAISE EXCEPTION 'No mover ítems entre subrubros.';
        END IF;
    END IF;
    IF EXISTS(SELECT 1 FROM ConfiguracionCalculoEvaluacion WHERE idTablaCalificacion=tabla_id) THEN
        IF TG_TABLE_NAME='tablacalificaciones' AND TG_OP='UPDATE'
           AND (to_jsonb(OLD)-ARRAY['activa','fechacese'])=(fila-ARRAY['activa','fechacese']) THEN
            RETURN NEW; -- cerrar una versión conserva su catálogo histórico
        END IF;
        RAISE EXCEPTION 'La tabla % ya está asociada a evaluaciones; su catálogo es inmutable.',tabla_id;
    END IF;
    IF TG_OP='DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END;
$$;
DO $$ DECLARE tabla TEXT;
BEGIN
    FOREACH tabla IN ARRAY ARRAY['tablacalificaciones','rubro','subrubro','item','reglacalculoitem'] LOOP
        EXECUTE format('CREATE TRIGGER trg_proteger_catalogo BEFORE INSERT OR UPDATE OR DELETE ON %I '
            'FOR EACH ROW EXECUTE FUNCTION proteger_catalogo_unp()',tabla);
    END LOOP;
END $$;

-- Una evaluación calificada conserva su asociación histórica con la tabla.
CREATE FUNCTION proteger_configuracion_unp() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
BEGIN
    IF EXISTS(SELECT 1 FROM EvaluacionMerito WHERE idEvaluacionLegajo=OLD.idEvaluacionLegajo
            AND fechaEvaluacion IS NOT NULL)
       OR EXISTS(SELECT 1 FROM EvaluacionPrueba WHERE idEvaluacionLegajo=OLD.idEvaluacionLegajo) THEN
        IF TG_OP='DELETE' THEN
            RAISE EXCEPTION 'No eliminar la configuración de una evaluación calificada.';
        ELSIF (NEW.idEvaluacionLegajo,NEW.idTablaCalificacion)
            IS DISTINCT FROM (OLD.idEvaluacionLegajo,OLD.idTablaCalificacion) THEN
            RAISE EXCEPTION 'No cambiar la tabla de una evaluación calificada.';
        END IF;
    END IF;
    IF TG_OP='DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_proteger_configuracion BEFORE UPDATE OR DELETE ON ConfiguracionCalculoEvaluacion
FOR EACH ROW EXECUTE FUNCTION proteger_configuracion_unp();

-- TRUNCATE no dispara los triggers de fila que actualizan totales. Usar DELETE
-- para que la eliminación también pase por las validaciones y el recálculo.
CREATE FUNCTION impedir_truncate_calculo_unp() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Usar DELETE en % para conservar las validaciones y el cálculo de puntajes.',TG_TABLE_NAME; END;
$$;
DO $$ DECLARE tabla TEXT;
BEGIN
    FOREACH tabla IN ARRAY ARRAY['configuracioncalculoevaluacion','datoscalculomerito',
        'reglacalculoitem','evaluacionmerito','presentacionmerito','registromerito',
        'evaluacionlegajo','evaluacionprueba','pruebaevaluaciondetalle',
        'tablacalificaciones','rubro','subrubro','item'] LOOP
        EXECUTE format('CREATE TRIGGER trg_no_truncar_calculo BEFORE TRUNCATE ON %I '
            'FOR EACH STATEMENT EXECUTE FUNCTION impedir_truncate_calculo_unp()',tabla);
    END LOOP;
END $$;
COMMIT;

-- USO (sustituir IDs y metadatos por los reales; NO ejecutar sin revisarlos).
-- 1) CALL registrar_tabla_unp('resolución real', DATE 'AAAA-MM-DD');
-- 2) Consultar el catálogo generado:
-- SELECT r.numero,s.orden,g.codigo,i.id,i.puntajePorUnidad,i.limiteAplicable
-- FROM ReglaCalculoItem g JOIN Item i ON i.id=g.idItem
-- JOIN SubRubro s ON s.id=i.idSubRubro JOIN Rubro r ON r.id=s.idRubro
-- WHERE r.idTablaCalificacion=1 ORDER BY r.numero,s.orden,i.id;
-- 3) Asociar evaluación, tabla y fecha REAL de adquisición de categoría:
-- INSERT INTO ConfiguracionCalculoEvaluacion
-- (idEvaluacionLegajo,idTablaCalificacion,inicioCategoriaEvaluada) VALUES(1,1,'2020-01-01');
-- 4) Ponencia internacional acreditada, presentada con el ítem PONENTE:
-- CALL registrar_puntaje_merito(1,1,1::SMALLINT,
--     '{"acreditado":true,"internacional":true}'); -- 1.5 puntos antes de topes
-- Cargo de rector por 1.5 años: cantidad 1; datos aniosAcreditados=1.5.
-- Idioma: cantidad 1; datos idioma="en", acreditado=true.
-- Valoración departamental: cantidad 1; datos puntajeComision=0.8, acreditado=true.
-- Encuesta: cantidad 1; datos encuesta=85, acreditado=true (6 puntos).
-- 5) Pruebas: insertar/actualizar PruebaEvaluacionDetalle con idItem del catálogo,
-- puntaje decidido por la comisión y fechaRegistro; idSubRubro debe quedar NULL.
-- 6) Declarar expresamente rubros SIN méritos, únicamente tras revisión completa:
-- UPDATE ConfiguracionCalculoEvaluacion SET rubrosSinMeritos=ARRAY[7,11]::SMALLINT[]
-- WHERE idEvaluacionLegajo=1;
-- 7) Los totales se actualizan al COMMIT. Para comprobar antes:
-- SELECT recalcular_evaluacion_unp(1);
-- SET CONSTRAINTS ALL IMMEDIATE;
-- SELECT puntajePorRubro,puntajeTotal,cumpleMinimo FROM EvaluacionLegajo WHERE id=1;

-- PENDIENTES QUE NO DEBEN RESOLVERSE CON SUPOSICIONES:
-- * Tres meses / exactamente un año: la comisión debe clasificar previamente
--   la capacitación. El motor no clasifica duraciones ambiguas automáticamente.
-- * Semestres con bono, >3 investigaciones o su combinación con tesis: error.
-- * Encuestas <55, decimales y agregación de semestres: error, no cero implícito.
-- * Idiomas: esta propuesta toma el mayor nivel acreditado por código de idioma
--   (sin sumar certificados del mismo idioma), con máximo 3 por idioma y 6 total.
--   La comisión debe unificar códigos y descartar certificados duplicados.
-- * Fracciones de cargos: la comisión acredita años, denominador y simultaneidad.
-- * Puntajes intermedios departamentales y de pruebas: decisión de la comisión.
-- * Los ajustes no pueden superar el puntaje derivado de la cantidad acreditada;
--   en valoraciones y pruebas pueden variar dentro del máximo del criterio.
--   Para cambiar cantidades, recalificar antes de que existan ajustes; después
--   debe revisarse el historial mediante un flujo de rectificación específico.
-- * Las condiciones documentales se declaran verificadas, no se leen los archivos.
-- * Un total >=55 solo supera el umbral; no acredita los requisitos de promoción.
-- * Un rubro con entradas pendientes NO se considera completo. Las declaraciones
--   sin méritos deben revisarse; no son un reemplazo para resultados faltantes.
