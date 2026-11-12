# Frontend conectado al esquema app

La entrada de producción (`main.tsx` → `ConnectedWorkspace`) usa cookies HttpOnly,
IDs numéricos y los contratos de `backend/API.md`. No guarda expedientes ni
calificaciones en estado local como sustituto del servidor. Los componentes
anteriores de `WorkspaceApp` permanecen para las pruebas del modelo anterior;
no son las pantallas montadas por `main.tsx`.

## Pantallas disponibles

- **Administrador:** cuentas en modal; alta y edición de docentes en modal,
  disponible también desde Usuarios para vincularlos; facultades, departamentos
  y tipos documentales; convocatorias, comisiones, miembros y asignaciones;
  tablas, rubros, subrubros e ítems; informes y actividad.
- **Docente:** apertura de legajo; méritos con datos específicos de calificación;
  versiones documentales; postulaciones y presentación de méritos con selección
  del catálogo de su convocatoria; seguimiento, observaciones, subsanaciones y
  resultados publicados. Las cuentas sin vínculo docente muestran una indicación.
- **Comisión:** expedientes asignados; inicio de evaluación; validaciones y
  observaciones; revisión de subsanaciones; creación de pruebas, calificación por
  rubro, recálculo, cierre con recomendación e informe y publicación de informes.

`client.ts` ofrece listados paginados (`list`/`all`), consulta por ID, altas,
actualizaciones parciales y bajas para los recursos permitidos. `resources.ts`
define el inventario, árbol de catálogo y decisiones de procedimientos.
`schema.ts` centraliza campos, etiquetas y serialización de formularios.
Las relaciones se seleccionan con datos del servidor; las claves foráneas no se
incluyen en las actualizaciones. Los listados y selectores se refrescan tras
escrituras mediante `onChanged`/`invalidate`.

## Calificación

Se resuelve evaluación → asignación → postulación → convocatoria → catálogo.
`calificar(id, numero, decisiones)` utiliza el **número** del rubro, no su ID.
Las decisiones conservan `idPresentacion`, `cantidadAcreditada`, `aceptar`,
`puntajeAsignado`, `justificacion` y los campos de pruebas del procedimiento.
Solo se envían decisiones editadas; no se aceptan méritos implícitamente.
`Calcular propuestas` envía `{}`. Los puntajes, mínimos y pendientes mostrados
proceden de las respuestas del backend, sin usar el motor local anterior.
El cierre requiere confirmación en modal y permite emitir sin publicar.

Los estados y unidades se toman de
`docs/Legajos_KBase/02-Análisis/Base de datos/AnotacionesBD.md`.
Los datos específicos anidados siguen las claves que lee
`backend/database/05_procedimientos_almacenados.sql`. Se conservan las propiedades
no editadas; no se completan evidencias o condiciones con valores inventados.

## Límites actuales

- Documentos: se registran nombre, versión y referencia de archivo existente.
  El backend aún no implementa transferencia binaria. No se muestra un control
  que finja subir archivos ni se interpreta una ruta arbitraria como URL segura.
- El servidor aplica pertenencia a comisión, permisos, historial, plazos y
  protección de tablas utilizadas. Sus errores se muestran conservando el borrador.
- Los JSON de instrucciones de rubros se consultan; no se expone un editor de
  reglas arbitrarias. La edición administrativa cubre campos ordinarios y puntajes.
- La consulta de actividad conserva el límite del endpoint de 200 operaciones.
- Informes se consultan y publican; no hay endpoint de descarga de PDF.

## Verificación

`pnpm run build`, `pnpm run lint`, `pnpm test`.
Las pruebas de contratos comprueban paginación, cookie, tipos y payloads de
calificación/cierre/legajo; las de formulario cubren booleanos, null, relaciones
inmutables y datos específicos. La prueba interactiva usó un servidor efímero
fuera del repositorio, sin escribir en PostgreSQL: alta en modal, catálogo,
error de calificación, aceptación y resultado persistido en ese servidor de
prueba. Revisado desbordamiento horizontal a 320 px. Esto no sustituye una prueba
completa autenticada contra el backend real con todos los perfiles.
