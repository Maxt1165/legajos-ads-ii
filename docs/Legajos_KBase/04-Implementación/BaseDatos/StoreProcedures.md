# Referencia de Procedimientos Almacenados y Datos Específicos (`StoreProcedures.md`)

Documentación unificada de la lógica de base de datos, contratos de procedimientos almacenados (`05_procedimientos_almacenados.sql`) y estructura JSON de `RegistroMerito.datosEspecíficos` para el Sistema de Legajos (UNP).

---

## 1. Arquitectura, instalación e integración

### 1.1 Secuencia de scripts
La base de datos utiliza exclusivamente el esquema `app` (con `search_path = pg_catalog, app, pg_temp`). El orden de instalación obligatorio es:
1. `00_configuracion_inicial.sql`: crea el esquema `app`.
2. `01_creacion_bd_con_tablas.sql`: crea el tipo `Categoria`, las 32 tablas del modelo y la tabla técnica `ControlReglasImplementacion`.
3. `02_indices.sql`: tres índices únicos parciales adicionales.
4. `03_reglas_de_implementacion.sql`: inicializa `ControlReglasImplementacion` e instala cinco funciones y cuarenta triggers.
5. `04_datos_tabla_calificaciones.sql`: carga oficial del catálogo (`TablaCalificaciones`, `Rubro`, `SubRubro`, `Item`).
6. `05_procedimientos_almacenados.sql`: instala los seis procedimientos almacenados, cinco funciones auxiliares y dos triggers de propuestas automáticas.

> Los directorios `referencia/` y `verificaciones/` contienen documentación y pruebas (`verificaciones/01_instalacion_y_reglas.sql`, `verificaciones/02_procedimientos_almacenados.sql` con `ROLLBACK`), no migraciones ejecutables.

### 1.2 Convenciones de llamada e integración (Rust / SQLx)
- **Retorno:** todo `CALL` devuelve una única fila con la columna `p_resultado` (`JSONB`), sin necesidad de cursores.
- **Transacciones:** los procedimientos no ejecutan `COMMIT` internos; múltiples `CALL` pueden agruparse en una sola transacción.
- **Sesión:** las operaciones requieren IDs reales y cuentas activas con sesión abierta.
- **Mapeo de tipos:** `INT -> i32`, `BIGINT -> i64`, `JSONB -> tipo JSON habilitado`.
- **Constantes operativas:** 12 meses/año, escala porcentual/cumplimiento de 0 a 100, `0` como ausencia de puntuación y precisión de 3 decimales según los tipos del modelo.

### 1.3 Triggers automáticos y límites de la API
- **Propuestas automáticas:** al actualizar `ValidacionDocumento` o insertar/modificar `EvaluacionMerito.cantidadAcreditada` dentro de una transacción autenticada, los triggers calculan la propuesta si existe evaluación y datos suficientes. Si se modifican otros metadatos del mérito, debe invocarse nuevamente `sp_calcular_puntaje_rubro`. Si ya existen ajustes previos y cambia el cálculo original, se exige rectificación explícita.
- **Contexto para escrituras directas:**
  ```sql
  SELECT set_config('legajos.id_usuario', '1', true);
  SELECT set_config('legajos.id_sesion', '1', true);
  UPDATE app.ValidacionDocumento SET decision = true, fechaHora = CURRENT_TIMESTAMP WHERE id = 1;
  ```
- **Límites de los procedimientos:** no sustituyen los permisos SQL de tabla (el servidor debe restringir escrituras directas), ni crean implícitamente usuarios, sesiones, convocatorias, postulaciones, comisiones ni registros de `EvaluacionPrueba`. Tampoco manipulan interfaz ni generan textos explicativos de pantalla.

---

## 2. Distribución de datos en el modelo

| Ubicación | Contenido y función |
| --- | --- |
| `Convocatoria.idTablaCalificacion` | Determina la tabla aplicable a la evaluación (vía `EvaluacionLegajo -> AsignacionComision -> Postulacion -> Convocatoria`), no la tabla activa global. |
| `Docente.fechaAuxiliar`, `fechaAsociado`, `fechaPrincipal` | Fechas de adquisición de categoría usadas para verificar vigencia temporal según la categoría evaluada. |
| `Rubro.instrucciones` y `SubRubro.instrucciones` | Reglas del catálogo con el objeto `instrucciones` y sus cuatro claves aprobadas. |
| `RegistroMerito.datosEspecíficos` | Características particulares de la evidencia en formato JSONB (solo el objeto del tipo de mérito correspondiente). |
| `RegistroMerito.fechaMerito` | Fecha utilizada por el cálculo para validar pertenencia temporal a la categoría. |
| `PresentacionMerito` | Ítem o subrubro elegido, `cantidadDeclarada` y estado de presentación. |
| `ValidacionDocumento` | Decisión de admisibilidad documental. Un estado aprobado en `PresentacionMerito` no sustituye esta validación. |
| `EvaluacionMerito` | `cantidadAcreditada`, bonificación, `puntajeCalculado` (propuesta) y `puntajeAsignado` (resultado aceptado). |
| `PruebaEvaluacionDetalle` | Nota única por criterio de clase magistral o entrevista. |
| `AjustePuntaje` y `Auditoria` | Registro inmutable de cambios justificados de puntaje, operación realizada, usuario y sesión. |

### Reglas generales para `RegistroMerito.datosEspecíficos`
- Los JSON de `instrucciones` (catálogo) y `datosEspecíficos` (mérito) cumplen propósitos distintos; nunca se incluye la clave `instrucciones` dentro de `datosEspecíficos`.
- No agregan columnas SQL ni duplican estado o autoría (ya gestionados por tablas del modelo).
- Tipos permitidos: booleanos para indicadores, números para cantidades/porcentajes y cadenas `AAAA-MM-DD` para fechas.
- `null` indica falta de dato; **no equivale a `false` ni a `0`**.

---

## 3. Catálogo de Procedimientos Almacenados

*(Los IDs en los ejemplos son ilustrativos; consultar el catálogo antes de invocar).*

### 3.1 `app.sp_registrar_legajo_completo`
Registra de forma atómica el legajo de un docente existente (ejecutado por el titular o un administrador), junto con sus méritos y rutas de versiones documentales.

```sql
CALL app.sp_registrar_legajo_completo(
  1,
  DATE '2026-11-12',
  '[{"descripcion":"Ponencia","fechaMerito":"2025-05-10",
     "tipoDocumento":null,
     "datosEspecificos":{"evento":{"extranjero":false,"caracter_internacional":true}},
     "versiones":[{"nombreArchivo":"ponencia.pdf","rutaArchivo":"documentos/ponencia.pdf"}]}]',
  1, 1, NULL
);
```
- **Retorno:** `idLegajo` e IDs de méritos y versiones creados.
- **Reglas:** no crea postulación ni almacena binarios de archivos (solo rutas). `versiones` puede ser `[]`. Un alta repetida del mismo legajo es rechazada por restricción `UNIQUE` (no duplica ni actualiza).

### 3.2 `app.sp_calcular_puntaje_rubro`
Permite a un miembro vigente de la comisión asignada calcular propuestas, aceptarlas, ajustar puntajes o calificar pruebas (`EvaluacionPrueba`). El parámetro `p_rubro` corresponde al **número del rubro en el catálogo**, no a su `id` generado.

1. **Proponer puntaje:**
   ```sql
   CALL app.sp_calcular_puntaje_rubro(1, 2, 1, 1, NULL,
     '{"meritos":[{"idPresentacion":1,"cantidadAcreditada":1}]}');
   ```
   - Calcula `puntajeCalculado` sin aceptarlo (requiere `aceptar: true` para pasar a `puntajeAsignado`).
   - Si faltan datos o la regla es ambigua, mantiene `puntajeCalculado` en `NULL` e informa el motivo (no asume `0`).
   - No sustituye `cantidadAcreditada` por `cantidadDeclarada` automáticamente.

2. **Aceptar propuesta:**
   ```sql
   CALL app.sp_calcular_puntaje_rubro(1, 2, 1, 1, NULL,
     '{"meritos":[{"idPresentacion":1,"aceptar":true}]}');
   ```
   - Confirmar una propuesta sin modificar el puntaje **no** genera un registro en `AjustePuntaje`.

3. **Cambiar/ajustar puntaje:**
   ```sql
   CALL app.sp_calcular_puntaje_rubro(1, 2, 1, 1, NULL,
     '{"meritos":[{"idPresentacion":1,"aceptar":true,
        "puntajeAsignado":1.0,"justificacion":"Motivo de la comisión"}]}');
   ```
   - Conserva el valor original de `puntajeCalculado`, actualiza `puntajeAsignado` y registra automáticamente `AjustePuntaje` y `Auditoria` dentro de la misma transacción. `justificacion` es obligatoria.

4. **Calificar clase magistral y entrevista (Rubro 5):**
   ```sql
   CALL app.sp_calcular_puntaje_rubro(1, 5, 1, 1, NULL,
     '{"pruebas":[{"idPrueba":1,"idItem":20,"puntaje":1},
                  {"idPrueba":2,"idSubRubro":8,"puntaje":2}]}');
   ```
   - Requiere crear previamente `EvaluacionPrueba` con la denominación del modelo.
   - Clase magistral utiliza los cuatro `idItem` del subrubro 5.1; entrevista utiliza directamente `idSubRubro` 5.2 (no existe ítem artificial para entrevista).
   - Registra una única nota por criterio (sin promedios por evaluador), ingresada por cualquiera de los miembros vigentes de la comisión. Modificaciones posteriores exigen `justificacion`, `AjustePuntaje` y `Auditoria` (`idVersionDoc` puede ser `NULL`).

### 3.3 `app.sp_recalcular_total_evaluacion`
Recalcula el puntaje total aceptado y el desglose por rubro aplicando límites de ítem, subrubro, rubro y `TablaCalificaciones.puntajeMinimo`.

```sql
CALL app.sp_recalcular_total_evaluacion(1, 1, 1, NULL);
```
- **Reglas:**
  - Los rubros sin presentaciones se reportan como `SIN MERITOS`, sin insertar registros ni notas en `0`.
  - Si existen propuestas, validaciones documentales o criterios de prueba pendientes, no se declara `cumpleMinimo`.
  - Umbral de aprobación: **55 de 100** sin redondeo (superarlo no acredita automáticamente los demás requisitos reglamentarios de ratificación o promoción).

### 3.4 `app.sp_cerrar_evaluacion_con_acta`
Cierra formalmente la evaluación y genera `InformeEvaluacion` con la copia histórica del resultado, rúbricas, méritos y recomendación.

```sql
CALL app.sp_cerrar_evaluacion_con_acta(1, 1, 'Recomendación de la comisión',
  '{"observaciones":"Texto del informe"}', 1, 1, NULL);
```
- **Reglas:**
  - El nombre del procedimiento se conserva por compatibilidad; **no crea registros en `Acta`**.
  - Por defecto cierra sin publicar; pasar `TRUE` en el último argumento publica simultáneamente.
  - Exige que todas las presentaciones estén resueltas y ambas pruebas completas.
  - El número de informe lo aporta la comisión; la versión se calcula bajo bloqueo.
  - Una evaluación concluida no puede reabrirse ni modificarse mediante estos procedimientos.

### 3.5 `app.sp_auditar_operacion`
Registra en `Auditoria` una operación realizada en la misma transacción. `idVersionDoc` es opcional como último argumento después de `p_resultado`.

```sql
CALL app.sp_auditar_operacion(1, 1, 'ACCION_REAL', '{"id":1}', '{"id":1,"campo":"nuevo"}', NULL);
```

### 3.6 `app.sp_obtener_resultados_docente`
Consulta evaluaciones o informes publicados (autorizado para el titular, administrador o miembro de la comisión asignada).

```sql
CALL app.sp_obtener_resultados_docente(1, 'EVALUACIONES', 1, 1, NULL);
CALL app.sp_obtener_resultados_docente(1, 'INFORMES_PUBLICADOS', 1, 1, NULL);
```
- El modo `'INFORMES_PUBLICADOS'` lee el desglose histórico guardado sin recalcular reglas vigentes.

---

## 4. Reglas de cálculo y `datosEspecíficos` por rubro

### Reglas transversales de acumulación
- `modoAcumulacion = TRUE`: suma los puntajes respetando límites de ítem, subrubro y rubro.
- `modoAcumulacion = FALSE`: toma el mayor puntaje acreditado (excluyente).
- El ítem o subrubro presentado debe pertenecer a `Convocatoria.idTablaCalificacion`.

### 4.1 Grados y títulos (Rubro 1)
- **JSON requerido:** ninguno.
- **Cálculo:** lee `SubRubro.puntajeMaximo` (tres subrubros sin ítems: 15 / 20 / 25, excluyentes; máximo del rubro 25).

### 4.2 Participación en eventos académicos
- **JSON requerido:**
  ```json
  {
    "evento": {
      "extranjero": null,
      "caracter_internacional": null
    }
  }
  ```
- **Cálculo:** lee `Item.puntajePorUnidad`, `bonificacionPorUnidad` y `limiteAplicable` (máximo del rubro 4). El rol (panelista/moderador o ponente) proviene del ítem seleccionado, la fecha de `fechaMerito` y la cantidad de `cantidadAcreditada`.
- **Reglas:** se requieren ambos indicadores booleanos. Basta que uno sea `true` para otorgar una única bonificación de `0.5` (no se duplica si ambos son `true`). En organización de eventos (6.2) estos indicadores no intervienen.

### 4.3 Capacitaciones
- **JSON requerido:**
  ```json
  {
    "capacitacion": {
      "fecha_inicio": null,
      "fecha_fin": null,
      "duracion": null,
      "unidad_duracion": "",
      "extranjero": null,
      "implica_calificacion": null,
      "institucion_publica": null,
      "universidad_acreditada": null
    }
  }
  ```
- **Cálculo:** exige `extranjero`. Si `extranjero = true`, exige los otros tres indicadores booleanos: aplica bonificación de `0.5` si `implica_calificacion = true` y (`institucion_publica = true` o `universidad_acreditada = true`). Respeta siempre el límite del ítem (en semestres: máximo 3 con bonificación incluida y máximo 6 del subrubro).
- **Reglas:**
  - Solo capacitaciones posteriores a la adquisición de la categoría evaluada.
  - El ítem se selecciona previamente según la documentación validada: exactamente 3 meses pertenece al ítem *b*; más de 3 meses al ítem *c*. No existe regla especial para exactamente un año académico. Los semestres acreditados se informan en `cantidadAcreditada`.
  - `fecha_inicio`, `fecha_fin`, `duracion` (número) y `unidad_duracion` (valores propuestos: `HORAS`, `MESES`, `ANIOS_ACADEMICOS`, `SEMESTRES`) son metadatos descriptivos de la evidencia; no modifican `Item.unidad` (0/1/2) ni convierten duraciones automáticamente.

### 4.4 Investigación y tesis o tesinas (Rubro 3)
- **JSON requerido:** ninguno.
- **Cálculo:** aplica únicamente a trabajos desde la adquisición de la categoría evaluada.
  - **Trabajo de investigación (`modoAcumulacion = FALSE`):** subrubro con tres ítems excluyentes ordenados por puntaje para los tramos globales `1 -> 3.5`, `2 -> 7`, `>= 3 -> 10`. El procedimiento suma `cantidadAcreditada` de trabajos distintos documentalmente válidos para determinar el tramo global (no multiplica ni acumula por documento).
  - **Tesis o tesinas (subrubro 3.2):** 1 punto por cada una (`Item` con tasa 1 y límite 10 en la carga actual; máximo propio del subrubro 10).
  - **Rubro 3 (`modoAcumulacion = TRUE`):** acumula ambos subrubros con máximo conjunto de 10.

### 4.5 Informes departamentales
- **JSON requerido:**
  ```json
  {
    "informe_departamental": {
      "periodo_inicio": null,
      "periodo_fin": null,
      "porcentaje_cumplimiento": null
    }
  }
  ```
- **Cálculo:** exige `porcentaje_cumplimiento` entre `0` y `100`.
  - `100%` propone el máximo del criterio (`1.2`, tomado de `limiteAplicable` o `SubRubro.puntajeMaximo`).
  - Porcentajes `< 100%` no se calculan proporcionalmente: la comisión debe enviar `puntajeAsignado` y `justificacion` en el mismo llamado a `sp_calcular_puntaje_rubro` (valoración inicial).
  - `periodo_inicio` y `periodo_fin` identifican el período evaluado sin alterar la fórmula.

### 4.6 Cargos y organización de eventos
- **JSON requerido (cargos):**
  ```json
  {
    "cargo": {
      "fecha_inicio": null,
      "fecha_fin": null,
      "meses_acreditados": null
    }
  }
  ```
- **Cálculo:**
  - **Cargos:** exige `meses_acreditados` (entero `>= 0`) y `cantidadAcreditada = 1`. Fórmula: `(meses_acreditados / 12) * tasa anual del ítem` (máximo 5). La unidad del catálogo se mantiene en años; no se convierten días ni fracciones de mes automáticamente.
  - **Superposición de cargos:** `fecha_inicio` y `fecha_fin` son obligatorias (límites inclusivos). Si dos cargos comparten al menos un día, las presentaciones afectadas pasan a estado observado (`ObservacionDocumental` y `Auditoria`), sin puntuarse ni aceptarse hasta resolver la observación. La pertenencia a la categoría sigue validándose con `fechaMerito` sin recortar períodos.
  - **Organización de eventos:** `0.5` por evento dentro de la categoría, máximo 2 (sin JSON adicional).

### 4.7 Materiales educativos, asesoría/jurado de tesis y RSU
- **Cálculo actual:** utilizan únicamente el ítem seleccionado, la validación documental favorable y `cantidadAcreditada`.
  - **Materiales:** módulo `1`, libro `3`; acumulativos hasta máximo `3`.
  - **Asesoría/jurado de tesis (Rubro 9):** patrocinio/copatrocinio de tesis sustentada `1`, jurado `0.2`; máximo `5`.
  - **Responsabilidad social universitaria:** `1` por actividad; máximo `6`.
- **Pendiente de definición (apartado 9):** el SQL actual no exige JSON para requisitos documentales de módulos ni asesoría de tesis (se comprueban en `ValidacionDocumento`). Quedan como propuesta opcional los siguientes esquemas si se requiere desglose estructurado:
  ```json
  {
    "modulo": {
      "disponible_biblioteca_central": null,
      "disponible_biblioteca_especializada": null,
      "evaluado_por_pares_departamento": null,
      "ratificado_consejo_facultad": null,
      "derivado_instituto_investigacion": null,
      "constancia_instituto_investigacion": null
    }
  }
  ```
  ```json
  {
    "tesis": {
      "identificador": "",
      "sustentada": null,
      "fecha_sustentacion": null
    }
  }
  ```
  *(El objeto `tesis` corresponde al patrocinio del rubro 9, distinto de las tesis/tesinas propias del rubro 3).*

### 4.8 Idiomas
- **JSON requerido:**
  ```json
  {
    "idioma": {
      "codigo": "",
      "es_materno": null,
      "certificado_instituto_unp": null,
      "certificado_instituto_acreditado": null
    }
  }
  ```
- **Cálculo:** el SQL utiliza todas las claves. `codigo` (ej. `en`, `fr`) se normaliza eliminando espacios extremos y pasando a minúsculas. El nivel (básico `1`, intermedio `2`, avanzado `3`) proviene del ítem y `cantidadAcreditada = 1`.
- **Reglas:**
  - No puntúa el idioma materno (`es_materno = true`) ni certificaciones fuera de instituto UNP o instituto acreditado.
  - Máximo `3` por idioma y `6` en total.
  - Se toma solo el nivel más alto acreditado por idioma y se rechazan los niveles inferiores. Si existen certificados del mismo idioma y mismo nivel, pasan a observación sin elegir por ID.

### 4.9 Consejería
- **JSON requerido:**
  ```json
  {
    "consejeria": {
      "periodo_inicio": null,
      "periodo_fin": null,
      "porcentaje_cumplimiento": null,
      "constancia_jefe_departamento": null
    }
  }
  ```
- **Cálculo:** propone el máximo del subrubro (`SubRubro.puntajeMaximo`, actualmente `4`) cuando `porcentaje_cumplimiento = 100` y `constancia_jefe_departamento = true`; en cualquier otro caso informado propone `0`. `periodo_inicio` y `periodo_fin` son metadatos del período.

### 4.10 Encuesta estudiantil
- **JSON requerido:**
  ```json
  {
    "encuesta": {
      "periodo_academico": "",
      "resultado": null
    }
  }
  ```
- **Cálculo:** `resultado` es un decimal de `0` a `100` (la BD no consolida encuestas de origen). Si está ausente permanece pendiente (no se interpreta como `0`). Varios resultados acumulan por máximo del catálogo, sin promedio.
- **Intervalos sin redondeo** (ej. `65.5` otorga `2` puntos):

| Resultado ingresado | Puntos |
| --- | ---: |
| `< 55` | 0 |
| `[55, 66)` | 2 |
| `[66, 76)` | 4 |
| `[76, 86)` | 6 |
| `[86, 100]` | 8 |

> **Nota de modelado:** los límites de los intervalos constan actualmente como texto en `Item.descripcion` / `instrucciones`. El procedimiento conserva la regla `< 55 -> 0` y lee la tasa del ítem seleccionado sin extraer rangos mediante expresiones regulares.

### 4.11 Clase magistral y entrevista (Rubro 5)
- **JSON requerido:** ninguno en `RegistroMerito.datosEspecíficos`.
- **Cálculo:**
  - **Clase magistral (subrubro 5.1):** cuatro criterios por `Item` con máximos `1`, `3`, `3`, `1` (subtotal máximo `8`).
  - **Entrevista (subrubro 5.2):** valoración directa del subrubro con máximo `2`.

---

## 5. Dependencias, decisiones de diseño y verificaciones

### 5.1 Dependencias relevantes del modelo
- `Rol/Permiso -> RolPermiso`; `Facultad -> DepartamentoAcademico -> Docente`.
- `Docente/Rol -> Usuario -> SesionUsuario`; `Docente -> Legajo -> RegistroMerito`.
- `TipoDocumento -> RegistroMerito -> VersionDocumento`; `SesionUsuario/VersionDocumento -> Auditoria`.
- `Facultad/TablaCalificaciones -> Convocatoria -> Postulacion` (con `Legajo`).
- `Convocatoria/DepartamentoAcademico -> ComisionEvaluadora -> AsignacionComision` y miembros.
- `TablaCalificaciones -> Rubro -> SubRubro -> Item`.
- `AsignacionComision -> EvaluacionLegajo -> EvaluacionMerito`, `InformeEvaluacion`, `EvaluacionPrueba -> PruebaEvaluacionDetalle` y `AjustePuntaje`.
- `Postulacion/RegistroMerito/VersionDocumento/SubRubro o Item -> PresentacionMerito -> ValidacionDocumento -> ObservacionDocumental -> Subsanacion`.

### 5.2 Decisiones de arquitectura vigentes
- Se descartaron las tablas auxiliares `ReglaCalculoItem`, `ConfiguracionCalculoEvaluacion` y `DatosCalculoMerito`, así como el registro explícito de `rubrosSinMeritos`.
- Los scripts antiguos en `migrations/` y `database/datos_demo.sql` pertenecen a un modelo incompatible (UUID, legajo por convocatoria, `UsuarioRol`, `CriterioCalificacion`) y no deben mezclarse con la secuencia `00`–`05`.
- Se retiraron comandos de `psql` (`CREATE DATABASE`, `\c`, tablas temporales, `ON COMMIT DROP`) y transacciones de nivel superior para compatibilidad directa con el migrador.
- `TablaCalificaciones` se crea antes de `Convocatoria` para declarar su FK en `CREATE TABLE`. La restricción `UNIQUE (VersionDocumento.id, idRegistroMerito)` y la FK compuesta `DEFERRABLE INITIALLY DEFERRED` de `PresentacionMerito` se mantienen dentro de sus definiciones de tabla.

### 5.3 Verificaciones ejecutadas (PostgreSQL 18)
- **Catálogo vigente aprobado:** `Resolución Nº 218-CU 2015` (vigencia `2015-04-15`, activa, sin cese, mínimo `55`), compuesta por **11 rubros, 18 subrubros y 38 ítems** (suma de máximos `100`).
- **Instalación y reglas (`00`–`04`):** validada desde cero en transacción conjunta y por archivo (`33` tablas, `32` secuencias, `66` índices, `5` funciones, `40` triggers de usuario y enum `Categoria` en `app`, sin objetos en `public`). Verificados auditoría con/sin contexto, ajuste atómico, historial inmutable, legajo único, tabla activa única, `CHECK` de cantidad negativa, `GENERATED ALWAYS` y triggers diferidos.
- **Procedimientos (`05`):** flujo completo validado con rollback (alta atómica de legajo, propuestas sin aceptar, aceptación, ajuste justificado, cálculo `meses/12`, tramos de investigación con tope 10 y suma de tesis, selección de idioma superior, valoración departamental, clase y entrevista, total `< 55` sin `cumpleMinimo`, cierre con informe y consultas). También se verificó el rechazo de sesión inválida, acceso no autorizado, ausencia de resultado en encuesta, decisiones duplicadas, entrevista sobre el máximo y modificaciones posteriores al cierre.

---
Responsable: Lesly Muñoz | Agente: Antigravity | Modelo: Gemini 4 Hydrogen (Medium) | Fecha: 2026-11-20 23:58:00-05:00

## Notas relacionadas

- [[02-Análisis/Modelo de Base de Datos]]
- [[04-Implementación/Decisiones técnicas]]
