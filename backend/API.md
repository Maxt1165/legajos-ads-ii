# API del esquema actual

Las rutas siguientes se montan en `routes/mod.rs`. Requieren la cookie de sesión de
`POST /api/auth/login`. Usuario y sesión de auditoría se obtienen del middleware:
no se aceptan IDs de actor suministrados por el cliente. Las escrituras y su
auditoría se confirman en una sola transacción, incluidos los CHECK diferidos.

## Prioridad 1: añadir docente

`POST /api/admin/docentes` (también `POST /api/docentes`), solo Administrador:

```json
{
  "id_departamento": 2,
  "categoria": "AUXILIAR",
  "dni": "12345678",
  "nombres": "Lucía",
  "apellidos": "Salazar Vega",
  "correo_institucional": "lucia.salazar@unp.edu.pe",
  "modalidad": "Nombrado",
  "regimen": "Tiempo completo",
  "fecha_nombramiento": "2020-03-01",
  "fecha_auxiliar": "2020-03-01",
  "fecha_asociado": null,
  "fecha_principal": null
}
```

Los identificadores del ejemplo se sustituyen por los reales. Respuesta `201`:
fila creada con `id` numérico y los campos snake_case anteriores. No se crea una
cuenta automáticamente. Usar ese `id` como `docente_id` de `POST /api/admin/usuarios`.
DNI de ocho dígitos; correo y DNI únicos; categoría AUXILIAR, ASOCIADO o PRINCIPAL.
El endpoint anterior `GET /api/admin/docentes` conserva su respuesta con nombre
del departamento para el selector de usuarios. `GET /api/docentes` devuelve las
filas del nuevo modelo y permite filtros y paginación.

## Prioridad 2: cargar rubros en el frontend

- `GET /api/tablas`: versiones de la tabla.
- `GET /api/tablas/{id}/catalogo`: `{tabla,rubros:[{...,subrubros:[{...,items:[]}]}]}`.
  Una sola consulta garantiza una instantánea consistente del árbol completo.
- `GET /api/rubros?id_tabla_calificacion=1`.
- `GET /api/subrubros?id_rubro=1`.
- `GET /api/items?id_sub_rubro=1`.

La migración 4 ya carga el catálogo aprobado (11 rubros, 18 subrubros, 39 ítems).
No se vuelve a ejecutar la migración desde una petición. Para nuevas versiones
hay altas y edición administrativas de tablas/rubros/subrubros/ítems. Una tabla
vinculada a una convocatoria queda protegida frente a cambios en su catálogo.

## Prioridad 3: calificar mediante procedimientos

`POST /api/evaluaciones/{id}/rubros/{numero}/calificar`:

```json
{
  "decisiones": {
    "meritos": [
      {"idPresentacion": 12, "cantidadAcreditada": 1, "aceptar": true}
    ],
    "pruebas": []
  }
}
```

Ejecuta **`CALL app.sp_calcular_puntaje_rubro`**, con el usuario y sesión actuales.
`numero` es el número del rubro (1–11 en el catálogo cargado), no su ID. Un cuerpo
`{}` calcula propuestas; `aceptar:true` registra la aceptación. Una valoración
expresa añade `puntajeAsignado` y `justificacion` a la decisión. Las decisiones
conservan las claves camelCase que exige el procedimiento SQL.

Para pruebas, crear primero `POST /api/pruebas` con `id_evaluacion_legajo` y
`denominacion` (`CLASE MAGISTRAL` o `ENTREVISTA PERSONAL`). La decisión incluye
`idPrueba`, `idItem` (clase) o `idSubRubro` (entrevista), `puntaje` y, si corresponde,
`justificacion`. No hay escritura directa de puntajes totales ni ajustes por CRUD.

- `POST /api/evaluaciones/{id}/recalcular`: llama a `sp_recalcular_total_evaluacion`.
- `POST /api/evaluaciones/{id}/cerrar`: llama a `sp_cerrar_evaluacion_con_acta`:

```json
{"numero":1,"recomendacion":"Sustento de la comisión","contenido":{},"publicar":false}
```

Devuelven directamente el `p_resultado` JSON del procedimiento, incluidos puntaje,
desglose y pendientes. La BD exige pertenencia vigente a la comisión, rechaza
referencias a otra evaluación/rubro y bloquea cambios después del cierre. Ser
administrador no sustituye la pertenencia a la comisión para calificar.

## Legajo completo y resultados

`POST /api/legajos/completo` llama a `sp_registrar_legajo_completo`:

```json
{
  "docente_id": 1,
  "fecha_apertura": "2026-11-12",
  "meritos": [{
    "descripcion": "Grado académico",
    "fechaMerito": "2020-01-01",
    "tipoDocumento": null,
    "datosEspecificos": {},
    "versiones": [{"numeroVersion":1,"nombreArchivo":"grado.pdf","rutaArchivo":"documentos/grado.pdf"}]
  }]
}
```

`meritos` admite `[]`. Solo titular o administrador. Los documentos registran
**metadatos y rutas**: este modelo no almacena contenido base64 ni implementa un
servicio de subida/descarga binaria. No enviar contenido de archivos a estos endpoints.

`GET /api/docentes/{id}/resultados?vista=INFORMES_PUBLICADOS` llama a
`sp_obtener_resultados_docente`. Vista alternativa: `EVALUACIONES`. El procedimiento
aplica los permisos de titular, administrador o comisión asignada.
`POST /api/informes/{id}/publicar` publica un informe emitido; administrador o
miembro vigente de su comisión. No crea ni recalifica el informe.

## Recursos del resto del modelo

Todos ofrecen `GET /api/{recurso}` y `GET /api/{recurso}/{id}`. Los listados devuelven
arrays, con `limit` (1–500, por defecto 100), `offset` (por defecto 0), `q` y filtros
exactos por `id`, campos `id_*`, `estado` o `numero` cuando existan.

| Recurso | POST | PATCH / PUT por ID | DELETE por ID |
|---|---|---|---|
| docentes | Administrador | Administrador | — |
| facultades, departamentos, tipos-documento | Administrador | Administrador | Administrador, si no tiene referencias |
| tablas, rubros, subrubros, items | Administrador | Administrador | Administrador; catálogo no utilizado |
| convocatorias, comisiones, miembros-comision | Administrador | Administrador | — |
| asignaciones-comision | Administrador | — | — |
| legajos | Mediante `/completo` | — | — |
| meritos | Titular o administrador | Titular o administrador, si no fue presentado | Igual; sin referencias |
| documentos | Titular o administrador | Inmutables: crear otra versión | Solo versiones no presentadas ni utilizadas en subsanaciones |
| postulaciones, presentaciones | Titular o administrador | — | — |
| evaluaciones, pruebas | Miembro vigente de la comisión asignada | Mediante procedimientos de calificación | — |
| evaluaciones-merito, detalles-prueba, ajustes | Mediante procedimientos | Mediante procedimientos | — |
| validaciones, observaciones | Comisión asignada, evaluación abierta | Comisión asignada, evaluación abierta | — |
| subsanaciones | Titular o administrador, observación abierta y plazo vigente | Comisión asignada: solo `estado_revision` | — |
| informes | Mediante cierre de evaluación | Mediante `/publicar` | — |

Los catálogos se consultan con sesión; los expedientes se filtran por titular,
comisión asignada o administrador. Las lecturas de evaluaciones internas se
reservan a comisión/administración; el titular usa el procedimiento de resultados.
La auditoría se consulta en `GET /api/actividad` (últimas 200 operaciones): el
administrador ve todas; comisión solo las propias; docente no tiene acceso. No
se exponen snapshots de auditoría que puedan contener hashes de cuentas.

Existen alias `/api/admin/facultades`, `/api/admin/departamentos`,
`/api/admin/tablas` y `/api/admin/convocatorias` con los mismos contratos.

Los nombres y tipos de entrada/salida de cada recurso corresponden a
`src/entities/persistencia/`. `POST` omite `id`; `PATCH` y `PUT` son actualizaciones
parciales y no permiten cambiar las claves foráneas. Los campos desconocidos se
rechazan. PostgreSQL comprueba campos requeridos, tipos, unicidad, rangos y referencias.
Campos generados/protegidos:

- Documentos: `fecha_hora_registro`.
- Postulaciones: `fecha_hora`, `estado` (queda nulo según el modelo actual).
- Presentaciones: `fecha_presentacion`, `estado` (por defecto del modelo).
- Evaluaciones: solo admite `id_comision_asignada`; fecha de inicio y estado inicial
  los fija el servidor. Una evaluación por asignación desde esta API.
- Pruebas: `puntaje_total`, `fecha_evaluacion` se guardan mediante procedimiento.
- Validaciones: `fecha_hora` se asigna al resolver `decision`.
- Observaciones: `estado` inicia en falso; la comisión puede actualizarlo.
- Subsanaciones: `fecha_hora_presentacion` y `estado_revision` iniciales son del servidor.

Estados y relaciones siguen las reglas de las migraciones; no se reactivan los
handlers UUID antiguos. Este cambio implementa el backend; las pantallas de
legajos/evaluación del frontend todavía requieren adaptar estos contratos.

## Verificación

- `cargo test --offline`: validaciones y cobertura HTTP de sesión para todas las rutas.
- `cargo test --offline --test api_workflow -- --ignored`: flujo con PostgreSQL real,
  alta y edición de docente, mérito, versión, postulación, presentación, comisión,
  asignación, evaluación, validación y calificación por procedure; restricciones de
  historial, escritura de puntajes y acceso por comisión. Todo termina en ROLLBACK;
  las secuencias pueden avanzar. Requiere un administrador activo y el catálogo.
- `cargo test --offline --test entidades_bd -- --ignored`: tipos de las 33 entidades.

Errores de sesión 401, permisos 403, registro no visible/inexistente 404, duplicados
409 y reglas/datos inválidos 422. Cada escritura devuelve éxito únicamente después
del commit; las excepciones de los procedimientos se devuelven como validación.
