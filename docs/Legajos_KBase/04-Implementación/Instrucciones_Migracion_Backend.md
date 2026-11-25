# Instrucciones de sincronización de Base de Datos para Backend

Documento con las indicaciones técnicas para que el equipo de Backend sincronice `backend/migrations/` y el código Rust (`backend/src/`) con los cambios aplicados en `backend/database/`, en concordancia con `docs/Diagramas/DiagramaBaseDatos.drawio` y [[02-Análisis/Modelo de Base de Datos]].

> [!IMPORTANT]
> No modificar directamente las migraciones ya ejecutadas (`1_tablas.sql` a `8_legajo_completo_idempotente.sql`) si los entornos locales o compartidos dependen de los checksums de SQLx (`_sqlx_migrations`). Se recomienda crear una **nueva migración incremental** (p. ej., `backend/migrations/9_sincronizacion_modelo_bd.sql`) o coordinar un reseteo limpio si se decide actualizar los archivos base.

---

## 1. Resumen de ajustes aplicados en `backend/database/`

1. **Tabla `app.ReclamoEvaluacion` (`01_creacion_bd_con_tablas.sql` y `03_reglas_de_implementacion.sql`):**
   - Se incorporó la columna obligatoria `argumento VARCHAR NOT NULL`.
   - Se añadió la restricción `UNIQUE` sobre `idInformeEvaluacion` (relación `1 : 0..1` con `app.InformeEvaluacion`).
   - Se eliminó la coma final sobrante tras `fechaReclamo TIMESTAMPTZ(0)`.
   - Se incluyó `'reclamoevaluacion'` en el arreglo de tablas de `03_reglas_de_implementacion.sql`.
2. **Uniformización de `app.VersionDocumento.id` y sus FKs a `INT` (`01_creacion_bd_con_tablas.sql` y `05_procedimientos_almacenados.sql`):**
   - `app.VersionDocumento.id`: `SMALLINT` → `INT`.
   - `app.Auditoria.idVersionDoc`: `SMALLINT` → `INT`.
   - `app.PresentacionMerito.idVersionDoc`: `SMALLINT` → `INT`.
   - `app.Subsanacion.idVersionDocumento`: `SMALLINT` → `INT`.
   - En `05_procedimientos_almacenados.sql`: el parámetro `p_version` de `app.sp_auditar_operacion` y la variable `version_id` de `app.sp_registrar_legajo_completo` pasaron de `SMALLINT` a `INT`.
3. **Renombrado de `rutaArchivo` a `rutaDocumento` en `app.VersionDocumento` (`01_creacion_bd_con_tablas.sql` y `05_procedimientos_almacenados.sql`):**
   - En `app.VersionDocumento`, la columna `rutaArchivo` pasó a denominarse `rutaDocumento VARCHAR NOT NULL`.
   - En `app.sp_registrar_legajo_completo`, el `INSERT INTO app.VersionDocumento` inserta en `rutaDocumento` (aceptando `COALESCE(v.value->>'rutaDocumento', v.value->>'rutaArchivo')` en el JSON de entrada para mantener retrocompatibilidad).
4. **Unificación a `JSONB` (`01_creacion_bd_con_tablas.sql`, `04_datos_tabla_calificaciones.sql` y `05_procedimientos_almacenados.sql`):**
   - `app.Rubro.instrucciones`: `JSON` → `JSONB`.
   - `app.SubRubro.instrucciones`: `JSON` → `JSONB`.
   - `app.EvaluacionLegajo.puntajePorRubro`: `JSON` → `JSONB`.

---

## 2. Script de migración sugerido (`backend/migrations/9_sincronizacion_modelo_bd.sql`)

Para aplicar estos cambios sin alterar los checksums de las migraciones `1` a `8`, agregar el siguiente archivo en `backend/migrations/9_sincronizacion_modelo_bd.sql`:

```sql
-- 09: Sincronización con el modelo de base de datos y DiagramaBaseDatos.drawio.

-- 1. Crear tabla app.ReclamoEvaluacion (ausente en 1_tablas.sql)
CREATE TABLE IF NOT EXISTS app.ReclamoEvaluacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idInformeEvaluacion INT NOT NULL UNIQUE REFERENCES app.InformeEvaluacion (id),
    argumento VARCHAR NOT NULL,
    evidencias JSONB,
    fechaReclamo TIMESTAMPTZ(0)
);

CREATE TRIGGER trg_bloquear_reglas
BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON app.ReclamoEvaluacion
FOR EACH STATEMENT EXECUTE FUNCTION app.bloquear_reglas_implementacion();

CREATE CONSTRAINT TRIGGER ct_validar_reglas
AFTER INSERT OR UPDATE OR DELETE ON app.ReclamoEvaluacion
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
EXECUTE FUNCTION app.validar_reglas_implementacion();

-- 2. Uniformizar VersionDocumento.id y sus FKs de SMALLINT a INT
ALTER TABLE app.VersionDocumento ALTER COLUMN id TYPE INT;
ALTER TABLE app.Auditoria ALTER COLUMN idVersionDoc TYPE INT;
ALTER TABLE app.PresentacionMerito ALTER COLUMN idVersionDoc TYPE INT;
ALTER TABLE app.Subsanacion ALTER COLUMN idVersionDocumento TYPE INT;

-- 3. Renombrar rutaArchivo a rutaDocumento en app.VersionDocumento
ALTER TABLE app.VersionDocumento RENAME COLUMN rutaArchivo TO rutaDocumento;

-- 4. Cambiar JSON a JSONB en Rubro.instrucciones, SubRubro.instrucciones y EvaluacionLegajo.puntajePorRubro
ALTER TABLE app.Rubro ALTER COLUMN instrucciones TYPE JSONB USING instrucciones::JSONB;
ALTER TABLE app.SubRubro ALTER COLUMN instrucciones TYPE JSONB USING instrucciones::JSONB;
ALTER TABLE app.EvaluacionLegajo ALTER COLUMN puntajePorRubro TYPE JSONB USING puntajePorRubro::JSONB;

-- 5. Actualizar procedimientos almacenados afectados (p_version INT, version_id INT, rutaDocumento)
DROP PROCEDURE IF EXISTS app.sp_auditar_operacion(INT, BIGINT, TEXT, JSONB, JSONB, JSONB, SMALLINT);

CREATE OR REPLACE PROCEDURE app.sp_auditar_operacion(
    p_usuario INT, p_sesion BIGINT, p_accion TEXT, p_antes JSONB, p_despues JSONB,
    INOUT p_resultado JSONB DEFAULT NULL, p_version INT DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE nuevo BIGINT;
BEGIN
    UPDATE app.ControlReglasImplementacion SET marca = NOT marca WHERE id;
    PERFORM app.exigir_sesion(p_usuario, p_sesion);
    IF NULLIF(btrim(p_accion), '') IS NULL THEN RAISE EXCEPTION 'La acción no puede estar vacía.'; END IF;
    INSERT INTO app.Auditoria(idUsuario, idSesionUsuario, idVersionDoc, accion, fechaHora, antes, despues)
    VALUES(p_usuario, p_sesion, p_version, p_accion, date_trunc('milliseconds', clock_timestamp()), p_antes, p_despues)
    RETURNING id INTO nuevo;
    p_resultado := jsonb_build_object('idAuditoria', nuevo);
END $$;

CREATE OR REPLACE PROCEDURE app.sp_recalcular_total_evaluacion(
    p_evaluacion INT, p_usuario INT, p_sesion BIGINT, INOUT p_resultado JSONB DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE rubro_fila RECORD; parte JSONB; rubros JSONB := '[]'; total NUMERIC := 0;
    pendientes INT := 0; minimo NUMERIC; antes JSONB; despues JSONB; auditado JSONB;
BEGIN
    PERFORM app.exigir_comision(p_evaluacion, p_usuario, p_sesion);
    SELECT to_jsonb(e) INTO antes FROM app.EvaluacionLegajo e WHERE id = p_evaluacion;
    FOR rubro_fila IN SELECT r.numero, t.puntajeMinimo FROM app.EvaluacionLegajo e
        JOIN app.AsignacionComision ac ON ac.id = e.idComisionAsignada
        JOIN app.Postulacion p ON p.id = ac.idPostulacion JOIN app.Convocatoria c ON c.id = p.idConvocatoria
        JOIN app.TablaCalificaciones t ON t.id = c.idTablaCalificacion
        JOIN app.Rubro r ON r.idTablaCalificacion = t.id WHERE e.id = p_evaluacion ORDER BY r.numero LOOP
        minimo := rubro_fila.puntajeMinimo;
        CALL app.sp_calcular_puntaje_rubro(p_evaluacion, rubro_fila.numero, p_usuario, p_sesion, parte);
        total := total + (parte->>'puntaje')::NUMERIC;
        pendientes := pendientes + (parte->>'pendientes')::INT;
        rubros := rubros || jsonb_build_array(parte);
    END LOOP;
    IF minimo IS NULL THEN RAISE EXCEPTION 'La tabla de la convocatoria no tiene rubros.'; END IF;
    UPDATE app.EvaluacionLegajo SET puntajeTotal = trunc(total, 3), puntajePorRubro = rubros,
        cumpleMinimo = CASE WHEN pendientes = 0 THEN total >= minimo END WHERE id = p_evaluacion;
    SELECT to_jsonb(e) INTO despues FROM app.EvaluacionLegajo e WHERE id = p_evaluacion;
    IF antes IS DISTINCT FROM despues THEN
        CALL app.sp_auditar_operacion(p_usuario, p_sesion, 'RECALCULAR_TOTAL_EVALUACION', antes, despues, auditado);
    END IF;
    p_resultado := jsonb_build_object('idEvaluacion', p_evaluacion, 'puntajeTotal', trunc(total, 3),
        'cumpleMinimo', despues->'cumpleminimo', 'pendientes', pendientes, 'rubros', rubros);
END $$;

CREATE OR REPLACE PROCEDURE app.sp_registrar_legajo_completo(
    p_docente INT, p_fecha DATE, p_meritos JSONB, p_usuario INT, p_sesion BIGINT,
    INOUT p_resultado JSONB DEFAULT NULL
) LANGUAGE plpgsql SET search_path = pg_catalog, app, pg_temp AS $$
DECLARE m JSONB; v RECORD; legajo_id INT; merito_id INT; version_id INT;
    resultado_meritos JSONB := '[]'; versiones JSONB; auditado JSONB;
BEGIN
    UPDATE app.ControlReglasImplementacion SET marca = NOT marca WHERE id;
    PERFORM app.exigir_sesion(p_usuario, p_sesion);
    PERFORM 1 FROM app.Docente WHERE id = p_docente FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'El docente no existe.'; END IF;
    IF NOT EXISTS(SELECT 1 FROM app.Usuario WHERE id = p_usuario AND
        (idDocente = p_docente OR esAdministrador)) THEN
        RAISE EXCEPTION 'Solo el titular o un administrador puede registrar este legajo.' USING ERRCODE = '42501';
    END IF;
    IF jsonb_typeof(p_meritos) IS DISTINCT FROM 'array' OR p_fecha IS NULL THEN
        RAISE EXCEPTION 'Indicar fecha de apertura y array de méritos (puede estar vacío).';
    END IF;
    PERFORM set_config('legajos.id_usuario', p_usuario::TEXT, TRUE);
    PERFORM set_config('legajos.id_sesion', p_sesion::TEXT, TRUE);

    SELECT id INTO legajo_id FROM app.Legajo WHERE idDocente = p_docente;
    IF legajo_id IS NULL THEN
        INSERT INTO app.Legajo(idDocente, fechaApertura) VALUES(p_docente, p_fecha) RETURNING id INTO legajo_id;
    END IF;

    FOR m IN SELECT value FROM jsonb_array_elements(p_meritos) LOOP
        IF NULLIF(btrim(m->>'descripcion'), '') IS NULL OR (m->>'fechaMerito') IS NULL
          OR jsonb_typeof(m->'versiones') IS DISTINCT FROM 'array' THEN
            RAISE EXCEPTION 'Cada mérito requiere descripción, fecha y array versiones.';
        END IF;
        INSERT INTO app.RegistroMerito(idLegajo, descripcion, fechaMerito, tipoDocumento, datosEspecíficos)
        VALUES(legajo_id, m->>'descripcion', (m->>'fechaMerito')::DATE,
            (m->>'tipoDocumento')::SMALLINT, (m->'datosEspecificos')::JSON) RETURNING id INTO merito_id;
        versiones := '[]';
        FOR v IN SELECT value, ordinality FROM jsonb_array_elements(m->'versiones') WITH ORDINALITY LOOP
            IF NULLIF(btrim(v.value->>'nombreArchivo'), '') IS NULL
              OR NULLIF(btrim(COALESCE(v.value->>'rutaDocumento', v.value->>'rutaArchivo')), '') IS NULL THEN
                RAISE EXCEPTION 'Cada versión requiere nombreArchivo y rutaDocumento.';
            END IF;
            INSERT INTO app.VersionDocumento(idRegistroMerito, numeroVersion, nombreArchivo, rutaDocumento)
            VALUES(merito_id, COALESCE((v.value->>'numeroVersion')::SMALLINT, v.ordinality::SMALLINT),
                v.value->>'nombreArchivo', COALESCE(v.value->>'rutaDocumento', v.value->>'rutaArchivo')) RETURNING id INTO version_id;
            versiones := versiones || jsonb_build_array(version_id);
        END LOOP;
        resultado_meritos := resultado_meritos || jsonb_build_array(jsonb_build_object('idRegistroMerito', merito_id, 'versiones', versiones));
    END LOOP;
    p_resultado := jsonb_build_object('idLegajo', legajo_id, 'idDocente', p_docente, 'meritos', resultado_meritos);
    CALL app.sp_auditar_operacion(p_usuario, p_sesion, 'REGISTRAR_LEGAJO_COMPLETO', NULL,
        p_resultado || jsonb_build_object('datosMeritos', p_meritos), auditado);
END $$;
```

---

## 3. Ajustes requeridos en el código Rust (`backend/src/`)

Al aplicar el renombrado de `rutaArchivo` → `rutaDocumento` y la incorporación de `app.ReclamoEvaluacion`:

1. **`backend/src/api/resources.rs` (línea 18, recurso `"documentos"`):**
   - Actualizar el mapeo de la columna SQL `rutaarchivo` a `rutadocumento`:
     ```rust
     // Si se mantiene la clave JSON "ruta_archivo" hacia el frontend:
     ("ruta_archivo", "rutadocumento")
     // O si se actualiza también el contrato JSON a "ruta_documento":
     ("ruta_documento", "rutadocumento")
     ```
2. **`backend/src/api/resources.rs` (nuevo recurso `"reclamos"`):**
   - Exponer la tabla `reclamoevaluacion` si se va a gestionar por API REST genérica:
     ```rust
     Resource {
         path: "reclamos",
         table: "reclamoevaluacion",
         fields: &[
             ("id", "id"),
             ("id_informe_evaluacion", "idinformeevaluacion"),
             ("argumento", "argumento"),
             ("evidencias", "evidencias"),
             ("fecha_reclamo", "fechareclamo"),
         ],
         create: Policy::Owner,
         update: Policy::None,
         delete: false,
         server_fields: &["fecha_reclamo"],
     },
     ```
3. **Verificación de compilación:**
   - Ejecutar `cargo check` y `cargo test` dentro de `backend/` tras añadir la migración.

Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-21 21:19:02-05:00
