# Índice de interfaces

Vista unificada de pantallas y flujos. Las notas de las primeras entregas quedan identificadas como antecedentes; el estado posterior se consulta también en [[04-Implementación/Frontend funcional con datos simulados]].

## Índice de interfaces (estado actualizado)

Implementación funcional del **16/10/2026**: [[04-Implementación/Interfaces/Evolución funcional#Items y edición por convocatoria]]. Incluye identificadores de Item, recuperación de datos anteriores y control de edición por fechas.

Actualización visual del **16/10/2026**: [[04-Implementación/Interfaces/Identidad visual#Ajustes visuales mínimos]]. Mantiene el estilo actual y documenta por separado las conexiones y reglas todavía pendientes.

Estado actual del frontend al **15/10/2026**: aplicación integrada con datos simulados. La navegación utiliza nombres de tareas y un inicio por perfil. El detalle funcional y las pruebas están en [[04-Implementación/Frontend funcional con datos simulados]]. Los códigos CU se conservan aquí para trazabilidad académica.

### Interfaces de producto

| Interfaz | Perfil | Ruta | Trazabilidad |
| --- | --- | --- | --- |
| Inicio y resumen de pendientes | Todos | `/#/inicio` | Navegación por tareas |
| Mi legajo: méritos y evidencias | Docente | `/#/mi-legajo` | CU01 / RF01–RF04 |
| Presentación a convocatoria | Docente | `/#/mi-legajo/presentacion` | CU02 / RF05–RF06 |
| Seguimiento y observaciones | Docente | `/#/mi-legajo/seguimiento` | CU03 / RF07 |
| Subsanaciones | Docente | `/#/subsanaciones` | CU04 / RF08 |
| Legajos asignados | Comisión | `/#/legajos` | CU05 / RF09 |
| Documentación del expediente | Comisión | `/#/legajos/documentos?docente=D-003` | CU06 / RF10 |
| Calificación y cierre con acta | Comisión | `/#/legajos/calificacion?docente=D-003` | CU07 / RF11–RF13 |
| Recomendación del comité | Comisión | `/#/legajos/recomendacion?docente=D-003` | CU08 / RF14 |
| Informes y publicación de resultados | Comisión | `/#/informes?docente=D-003` | CU09 / RF14; publicación separada RDN-14 |
| Resultados personales | Docente | `/#/resultados` | CU10/CU11 / consulta personal |
| Usuarios y roles | Administrador | `/#/usuarios` | CU12 / RF16 |
| Tabla de calificaciones y versiones | Administrador | `/#/tabla-calificaciones` | CU13 / RF17 |
| Convocatorias y estados | Administrador | `/#/procesos` | CU14 / RF18 |
| Actividad | Administrador y comisión en su ámbito | `/#/actividad` | RF19 |
| Identidad visual | Todos | `/#/sistema-visual` | Catálogo compartido |
| Iniciar sesión y cerrar sesión | Los tres roles | Formulario sin sesión; `/#/login` al cerrar | CU00 / RNF08; sesión simulada, sin backend |

### Criterios conservados

- [[04-Implementación/Interfaces/Identidad visual#Identidad visual]]: tokens, componentes y accesibilidad base.
- Datos ficticios identificados, con archivos de muestra y persistencia local.
- Estados vacío, error y éxito, confirmaciones y acciones para continuar el proceso.
- Carga al restaurar sesión y al leer archivos; sin esperas artificiales para acciones locales.
- Consulta personal y publicación son acciones distintas; la comisión recomienda y los consejos resuelven según el modelo normativo.
- Rutas antiguas conservadas como alias; identificadores CU fuera del menú de la aplicación.

### Antecedentes de diseño

Los acuerdos del **16/10/2026** se consolidan en [[04-Implementación/Interfaces/Evolución funcional#Ajustes pendientes de interfaz (acuerdos originales)]]. Su implementación local y verificación se describen en [[04-Implementación/Interfaces/Evolución funcional#Integración funcional de presentación y evaluación (estado actualizado)]]. El TXT de entrega, actualizado desde estas notas, está en `docs/Ajustes_interfaz_pendientes.txt`.

- [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU01 a CU05 y CU07 (versión anterior)]].
- [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]].
- [[04-Implementación/Interfaces/Validación de interfaces#Validación CU06 a CU10]].
- [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]].
- [[04-Implementación/Interfaces/Evolución funcional#Integración CU11 a CU14 y revisión funcional (revisión anterior)]].

Las notas anteriores describen entregas previas. Para el comportamiento integrado actual, consultar [[04-Implementación/Frontend funcional con datos simulados]].

## Interfaces CU01 a CU05 y CU07 (versión anterior)

> [!info] Antecedente de implementación
> Esta nota conserva la revisión de una etapa anterior. Para CU00, los diagramas consolidados, los títulos vigentes y el estado actual del informe, consultar [[05-Entregables/Sincronización del informe y CU00]]. Las cantidades de páginas de aquella etapa no describen el total consolidado actual.


> Nota histórica de la rama entrante. La interfaz vigente prioriza la aplicación integrada de `33fcdc5`; sus rutas, nombres y límites se describen en [[04-Implementación/Frontend funcional con datos simulados]] y [[04-Implementación/Resolución del pull y prioridad de interfaz]]. El módulo `documentWorkflow.ts` se conserva por compatibilidad; la aplicación utiliza el repositorio central.

Implementación React + TypeScript + Tailwind en `frontend/src/features/records/`. Referencias: las seis páginas de `docs/Diagramas/Diagramas_Colaboracion.drawio`, [[02-Análisis/Clases]], [[04-Implementación/Interfaces/Identidad visual#Identidad visual]], [[01-Contexto/Tabla_de_Calificaciones#Tabla de calificaciones]] y [[01-Contexto/Normativa del proceso#Plazos y calendario]].

### Correspondencia con colaboración

| Página | Interfaz y ruta | Interacciones implementadas |
| --- | --- | --- |
| CU01, registro y edición | `TeacherRecords.tsx`, `/#/registrar-legajo` | Once rubros, instrucciones, subítems, méritos, datos, evidencia, previsualización PDF/imagen, borrador al navegar y edición previa a presentación. Reemplazar evidencia conserva versiones. |
| CU02 | `TeacherRecords.tsx`, `/#/presentar-legajo` | Comprobar documentación, resumen por facultad, advertencias, confirmación explícita, fecha de presentación y bloqueo de edición ordinaria. |
| CU03 | `TeacherRecords.tsx`, `/#/estado-legajo` | Estado del legajo, selección de observación, justificación, rubro afectado y vencimiento comunicado. |
| CU04 | `TeacherRecords.tsx`, `/#/subsanar-observaciones` | Corrección por observación, versiones corregidas, guardado de borrador y envío separado. El envío no marca automáticamente una observación como subsanada. |
| CU05 | `AssignedRecords` en `TeacherRecords.tsx`, `/#/consultar-legajos` | Buscar por nombre exclusivamente en asignados a Ingeniería de Sistemas, seleccionar docente, consultar datos/documentos, filtrar por rubro y leer observaciones. También consulta los méritos nuevos de Ana guardados desde CU01. |
| CU07, ajustes | `Grading.tsx`, `/#/calificar-legajo` | Buscar docente asignado, tabla de once rubros, ajuste justificado dentro del máximo, historial anterior/nuevo y recálculo del total y mínimo. |
| CU07, clase magistral | `Grading.tsx` | Fecha, cuatro criterios con máximos 1/3/3/1, observaciones, guardado y actualización del rubro 5. |
| CU07, entrevista | `Grading.tsx` | Fecha posterior o igual a clase registrada, puntaje máximo 2, observaciones y recálculo del rubro y total. |

### Modelo y conservación del trabajo previo

`Merit`, `Attachment`, `Observation`, el registro de pruebas y el historial de ajustes representan las interacciones de RegistroMerito, Documento/VersionDocumento, ObservacionDocumental/Subsanacion, PruebaEvaluacion y AjustePuntaje. El formulario recoge datos específicos de institución, duración/cantidad/nivel además de fecha y descripción; no se introduce un motor normativo completo por subítem.

Los módulos CU06/CU08/CU09/CU10, su modelo, datos y clave `legajos-evaluacion-demo-v1` se conservan. `App.tsx` incorpora enlaces y renderizado de las nuevas pantallas. Los puntajes de CU07 se comparten en la sesión con las vistas existentes a través del docente seleccionado, sin modificar sus componentes. Las evaluaciones concluidas permanecen bloqueadas para calificar. Elena permite probar CU07.

Claves nuevas: `legajos-registro-v1-D-001` para registro, presentación y subsanación de Ana; `legajos-calificacion-v1` para puntajes, pruebas e historial. Archivos PDF/PNG/JPG de hasta 2 MB se leen como datos locales. El límite total depende del navegador: si falla la persistencia se informa que solo se conserva la sesión. El prototipo no sustituye almacenamiento documental de servidor.

### Recorridos y límites

1. CU01: elegir rubro y subítem, completar mérito y adjuntar PDF o imagen. Añadir al borrador, previsualizar, editar y navegar entre rubros. La navegación conserva los datos del mérito en borrador; Guardar legajo confirma los cambios y no equivale a presentar.
2. CU02: comprobar documentación, revisar faltantes y confirmar. Se exige al menos un documento adjunto en el legajo guardado y guardar cualquier cambio pendiente en borrador. Los faltantes son advertencias: tener evidencia por rubro no certifica admisibilidad ni autenticidad. La clase/entrevista corresponde a la comisión.
3. CU03/CU04: sin observaciones se muestra un estado vacío. Se pueden importar observaciones de CU06 del mismo docente. CU06 no registra el vencimiento, por lo que se informa su ausencia y se bloquea el envío; no se inventa un cómputo de días hábiles ni se añade ese campo al trabajo del compañero. El formulario de corrección permite preparar el borrador; para habilitar el envío, el dato `Observation.deadline` debe proceder de una comunicación institucional incorporada a los datos. No hay backend ni flujo de comunicación del plazo en este alcance.
4. CU05: buscar Ana o Elena; Luis pertenece a otra asignación. Abrir detalle y filtrar documentos por rubro.
5. CU07: seleccionar Elena, ajustar un rubro y justificar. Registrar clase y luego entrevista. Cambiar de pantalla y regresar conserva las notas. Se reutiliza `totalScore`, que suma sin redondear cada ítem para alcanzar 55. Los máximos de rubro y pruebas se validan; los ajustes por rubro no sustituyen un cálculo exhaustivo de cada criterio documental ni verifican por sí solos exclusiones o elegibilidad.

No se implementan autenticación, autorizaciones de servidor, convocatoria configurable, notificaciones, revisión final de subsanaciones ni cierre de evaluación. La asignación es una muestra local. Los documentos precargados de CU05 conservan el detalle textual existente; los archivos nuevos de CU01 tienen vista previa real. No se sobrescriben los datos precargados de los casos del compañero con méritos nuevos.

### Identidad y verificación

Reutiliza Panel, Badge, Input, Select, Textarea, Notice, Button y ButtonGroup, sin ampliar su API. Tailwind compone grillas, separación y adaptación móvil; `records.css` añade desplazamiento vertical de navegación y estados de controles. No crea paletas, sombras ni degradados. Se mantienen etiquetas visibles, controles nativos y avisos accesibles.

Verificación: `npm run build`, `npm run lint` y `npm test` (11 pruebas existentes). No se realizó una verificación visual automatizada en navegador; compilación y lint no certifican accesibilidad ni recorridos de archivos de extremo a extremo.


Revisión posterior: [[04-Implementación/Interfaces/Validación de interfaces#Contraste con diagramas de colaboración]], con ajustes de borrador, presentación, subsanación y consulta documental.

## Interfaces CU06 a CU10

Interfaces React de los flujos aportados por el equipo. Aplican [[04-Implementación/Interfaces/Identidad visual#Identidad visual]] y reutilizan Button, ButtonGroup, Input, Select, Textarea, Panel y Badge. Se añaden Notice y EmptyState al catálogo compartido.

### Navegación

| Ruta | Caso de uso | Pantalla y operaciones |
| --- | --- | --- |
| `/#/validar-documentacion` | [[03-Diseño UML/Casos de uso/CU06 - Validar documentación]] | Búsqueda, selección de docente y documento, vista de evidencia, veredicto y justificación |
| `/#/recomendaciones` | [[03-Diseño UML/Casos de uso/CU08 - Registrar recomendaciones de evaluación]] | Verificación de evaluación y formulario de recomendación |
| `/#/informes` | [[03-Diseño UML/Casos de uso/CU09 - Generar informes de evaluación]] | Parámetros, generación de instantánea, historial, vista y descarga HTML |
| `/#/mi-evaluacion` | [[03-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]] | Consulta personal, once rubros, detalle de calificaciones y observaciones |
| `/#/sistema-visual` | Catálogo | Componentes compartidos y ejemplos de formulario, avisos y vacío |

Las rutas con hash permiten abrir directamente cada pantalla sin configuración de reescritura de servidor.

### Relación con Boundary, Control y Entity

| Elemento del análisis | Representación en frontend |
| --- | --- |
| BuscarDocente | TeacherSearch; consulta local por nombre, código/departamento y facultad |
| ConsultarLegajo | TeacherSummary y listado documental/contexto de evaluación |
| ValidarDocumento | DocumentPreview y VerdictForm |
| FormularioRecomendacion | Recommendations |
| FormularioInforme | Reports |
| DetalleEvaluacion | EvaluationResults y ScoresTable |
| Controles de consulta/validación/recomendación/informe | Funciones de los componentes y modelo local; no servicios de backend |
| Entidades y registros | Datos tipados, Workspace, validaciones, recomendaciones e instantáneas de informe |

Los nombres Legajo y LegajoDocente de los diagramas se mantienen como términos del análisis; no se introduce una segunda tabla o API por esa diferencia nominal.

### Comportamiento compartido

- Navegación lateral con indicador de pantalla activa y entrada al catálogo.
- Búsqueda sin distinción de tildes/mayúsculas, filtro por facultad y estado sin resultados.
- Docente seleccionado compartido entre CU06, CU08 y CU09; formularios reiniciados al cambiar docente.
- CU10 fijo a la identidad ficticia Ana Torres, sin selector de expedientes ajenos.
- Datos locales en clave `legajos-evaluacion-demo-v1`; historial de validaciones/recomendaciones y reportes sobreviven a recarga.
- Datos ilegibles y almacenamiento no disponible producen aviso. No hay solicitudes a un backend ni estados de carga de red simulados.
- Revisión documental editable solo antes del cierre; expedientes concluidos quedan en consulta. El filtro determina qué documento puede abrir un formulario.
- Informe final requiere evaluación concluida coherente y recomendación vigente; resumen puede guardarse como borrador con avisos de su generación.
- Cada informe captura puntajes, recomendación y validaciones al generarse. Su descarga HTML no cambia si después se modifica la evaluación local.
- Descarga escapa texto del usuario; no interpreta títulos o fundamentos como HTML.

### Datos y límites

Ana: evaluación finalizada, 77,1/100 y condiciones de promoción precargadas; Luis: finalizada con 50/100; Elena: en curso y seleccionada al iniciar el espacio de revisión. Las muestras concluidas tienen validaciones anteriores al cierre; la historia local de versiones previas se conserva y se señala si presenta inconsistencias. Personas, documentos y condiciones son ficticios. La representación de evidencia es HTML de muestra, no un visor conectado a archivos reales.

No se implementan autenticación, asignación segura de evaluadores, validación de firmas, almacenamiento institucional, cálculo de CU07, calendario/subsanación, publicación ni resolución de consejos. Su alcance y reglas permanecen en las notas correspondientes.

### Accesibilidad y adaptación

Etiquetas visibles, controles nativos, mensajes enlazados por aria-describedby, errores con foco al campo, estados textuales además de color, navegación por enlaces y teclado, enlace de salto al contenido, aria-current en navegación y aria-expanded en detalles. Tablas con caption, encabezados y contenedor desplazable por teclado.

En escritorio se separan búsqueda, lista y documento. En móvil la navegación se distribuye y los paneles pasan a una columna; las tablas se desplazan dentro de su contenedor.

### Código y ejecución

- Entrada/navegación: `frontend/src/App.tsx`.
- Vistas y formularios: `DocumentReview.tsx` (CU06), `Recommendations.tsx` (CU08), `Reports.tsx` (CU09) y `EvaluationResults.tsx` (CU10), en `frontend/src/features/evaluation/`.
- Reglas, persistencia y exportación: `frontend/src/features/evaluation/model.ts`; datos precargados aislados en `mockData.ts`; búsqueda y tablas en `shared.tsx`.
- Composición: `frontend/src/styles/workbench.css`, con tokens semánticos.
- Catálogo: `frontend/src/ComponentCatalog.tsx`, accesible desde App.
- Gestor: pnpm 11.25.0 fijado en package.json; lockfile existente conservado.

Desde frontend: `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm run build`, `pnpm run lint` y `pnpm test`. El runtime usado para desarrollo es Node 24.19.0.

Las verificaciones realizadas y sus límites se registran en [[04-Implementación/Interfaces/Validación de interfaces#Validación CU06 a CU10]].

### Capturas de referencia

Capturas del prototipo con datos ficticios. Los resultados mostrados corresponden al recorrido de revisión realizado en el navegador.

#### CU06 - Revisión documental

![[04-Implementación/Interfaces/Recursos/CU06-escritorio.jpg]]

#### CU08 - Recomendación

![[04-Implementación/Interfaces/Recursos/CU08-escritorio.jpg]]

#### CU09 - Informe generado

![[04-Implementación/Interfaces/Recursos/CU09-escritorio.jpg]]

#### CU10 - Consulta personal

![[04-Implementación/Interfaces/Recursos/CU10-escritorio.jpg]]

#### CU10 - Vista móvil

![[04-Implementación/Interfaces/Recursos/CU10-movil.jpg]]

### Revisión de correspondencia

[[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]] contiene el contraste por mensajes, discrepancias corregidas y cobertura real de RDN. La suma y presentación conservan decimales como 54.999, sin convertirlos en 55. Aprobar documentos no finaliza CU07.

### Textos y colaboración

Por decisión de presentación, las pantallas, vistas de documentos e informes HTML omiten rótulos de demostración o datos ficticios. Se mantienen avisos funcionales del proceso: evaluación en curso, pendientes documentales, mínimo de puntaje, recomendación y aprobación por órganos competentes. El alcance técnico sigue documentado en esta bóveda y en el README.

Los módulos separados por caso de uso y los datos precargados aislados reducen cambios concurrentes en los mismos archivos. El estado local `workspace*.json` de Obsidian, sus cachés y los bloqueos temporales se ignoran; los ajustes compartidos permanecen versionados. `.gitattributes` normaliza texto a LF y reconoce imágenes/PDF como binarios. Evitar mezclar cambios de datos, identidad visual y reglas cuando no sean necesarios para una tarea.
