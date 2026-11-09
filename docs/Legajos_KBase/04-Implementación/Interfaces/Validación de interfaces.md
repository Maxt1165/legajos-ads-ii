# Validación de interfaces

Comprobaciones, contraste con diagramas y cobertura. Cada bloque mantiene sus resultados y limitaciones propios.

## Validación CU06 a CU10

Registro de comprobaciones del prototipo local descrito en [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]]. No certifica cumplimiento institucional ni un backend inexistente.

### Comprobaciones de código

| Comprobación | Resultado |
| --- | --- |
| pnpm install --frozen-lockfile | Dependencias instaladas desde el lockfile existente |
| pnpm run build | TypeScript y producción Vite correctos |
| pnpm run lint | ESLint correcto |
| pnpm test y ejecución directa del archivo con Node | Once pruebas del modelo correctas; la ejecución directa enumera los once casos |
| Mermaid | Cinco fuentes analizadas con Mermaid 12.2.0; sintaxis válida |
| Numeración BCE | CU06 comunicación/secuencia: 22; CU08: 16; CU09: 18; CU10: 14 mensajes consecutivos |

Las pruebas del modelo verifican topes y ejemplos, umbrales 54.99/54.999/54.995 frente a 55 y suma decimal sin redondeo por ítem, recuperación de datos locales inválidos/no disponibles, escape de texto libre en la serialización HTML y correspondencia entre ítems y once puntajes. La prueba HTML opera en memoria y no realiza una descarga.

### Recorridos realizados en navegador

| Recorrido | Resultado observado |
| --- | --- |
| CU06: enviar sin veredicto/justificación | Mensajes asociados y foco en primer campo inválido |
| CU06: buscar un nombre inexistente y limpiar | Estado vacío y recuperación de los tres docentes |
| CU06: registrar observación justificada en Elena | Estado actualizado e historial; cambiar a pendientes selecciona otro documento y reinicia el formulario |
| CU06: filtro aprobado sin coincidencias | Estado vacío; ningún formulario ni documento activo oculto |
| CU06: Luis con evaluación concluida | Solo consulta y explicación de la necesidad de reapertura documentada |
| CU08: formulario vacío y emisión fundamentada | Errores requeridos verificados en revisión inicial; nueva emisión negativa fundamentada de Luis verificada en revisión de coherencia |
| CU08: Luis con 50 puntos | Opciones de ratificación/promoción deshabilitadas |
| CU08: Elena con evaluación en curso | Emisión deshabilitada y explicación visible |
| CU09: título vacío y generación válida | Error asociado; después informe generado con once rubros y recomendación |
| CU09: recarga | Historial recuperado; nuevo borrador de Elena conserva avisos, puntaje provisional y validaciones de su generación |
| CU09: cambiar recomendación después de generar | El informe anterior conserva el fundamento capturado al generarse |
| CU10: abrir detalle | Once rubros; sin buscador de terceros ni edición; antecedentes de Ana, sin observaciones de Elena |
| CU10: expandir capacitación | Ítems de 3 + 3 + 2 puntos, total 8, más evidencia y observación |
| Navegación por teclado | Salto al contenido enfoca main sin cambiar la pantalla; errores enfocan campos |
| Diseño a 320 px | Verificado de nuevo tras las correcciones: las cuatro pantallas con ancho de documento de 320 px; tablas desplazables dentro del contenedor |
| Escritorio | Revisión visual y capturas con viewport 1440 px |

### Limitación de descarga

El navegador rechazó el permiso para descargar desde localhost. Se detuvo esa comprobación y no se intentó obtener el archivo por otra vía. La exportación HTML está implementada, pero la descarga de extremo a extremo queda **no verificada**. La generación, vista previa, persistencia e inmutabilidad del informe sí se verificaron.

### Límites de la revisión

No se realizó auditoría completa de accesibilidad, contraste instrumental, prueba con lector de pantalla ni medición específica de zoom al 200 %. La revisión de móvil no equivale a esas comprobaciones. No se verificó render dentro de una instalación de Obsidian; la sintaxis Mermaid fue analizada y los bloques están enlazados en la bóveda.

Autenticación, permisos de servidor, carga de documentos institucionales, validación externa, calendario y trámites de aprobación/impugnación requieren implementación e integración posteriores.

Capturas: [[04-Implementación/Interfaces/Índice de interfaces#Capturas de referencia]].

### Segunda revisión de coherencia

Se contrastaron además guardas de fase, fecha de cierre, recomendación vigente y coexistencia de antecedentes de versiones previas. El expediente de Ana con revisiones locales posteriores al cierre se marca por revisar; se conserva su recomendación como registro previo y sus informes como instantáneas históricas. Un rechazo documental previo al cierre se distingue de una observación pendiente.

[[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]] recoge las correcciones y la cobertura real de requisitos. La tabla de recorridos combina verificaciones iniciales con las regresiones indicadas; no acredita una ejecución integral del proceso institucional.

### Limpieza de presentación y organización

Se retiraron los rótulos de demostración, datos ficticios y ejemplos de la navegación, documentos, catálogo, vista previa e informe HTML. Permanecen los estados y restricciones del proceso. La migración del guardado anterior sustituye únicamente el texto exacto de los antecedentes precargados; conserva identificadores, fechas, registros del usuario e informes históricos.

Las pantallas se separaron en módulos por CU y los datos en `mockData.ts`. Build, lint y las once pruebas del modelo se ejecutaron sobre esta organización; la prueba de migración comprueba también la conservación de observaciones anteriores. Las capturas enlazadas se actualizan con la presentación sin rótulos de demostración.

La comprobación final a 320 px incluye la barra vertical del navegador: el contenido se ajusta al ancho útil de 305 px en las cuatro pantallas, sin desplazamiento horizontal de la página. Las tablas conservan su desplazamiento interno. Se actualizaron las capturas de escritorio a un viewport de 1440 px y la de móvil a 320 px.

## Revisión de coherencia CU06 a CU10

### Resultado y alcance

Los recorridos principales de CU06, CU08, CU09 y CU10 corresponden a los participantes, acciones y resultados de las especificaciones del equipo. Se corrigieron discrepancias de cálculo, selección y fases. La cobertura es de **prototipo local**, no de implementación integral del proceso institucional.

La revisión cruzó especificaciones y mensajes BCE, [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad]], [[02-Análisis/Procesos del negocio]], [[02-Análisis/Estados del expediente]], [[01-Contexto/Tabla_de_Calificaciones#Tabla de calificaciones]], identidad visual, componentes React, modelo y pruebas. Los escenarios generales EV siguen siendo un catálogo; esta revisión no convierte todo el catálogo en pruebas ejecutadas.

### Correspondencia entre mensajes y pantallas

| CU | Mensajes | Implementación de presentación | Resultado comprobable |
| --- | --- | --- | --- |
| CU06 | 1-5 | TeacherSearch | Buscar y mostrar docentes |
| CU06 | 6-10 | Selección y TeacherSummary | Abrir contexto del legajo al seleccionar |
| CU06 | 11-15 | Listado y DocumentPreview | Mostrar únicamente un documento incluido en el filtro activo |
| CU06 | 16-22 | VerdictForm, historial y estado | Registrar veredicto justificado en revisión abierta; cerrado queda en consulta |
| CU08 | 1-10 | TeacherSearch, ScoreSummary y contexto | Verificar docente, puntaje, fase y antecedentes antes de recomendar |
| CU08 | 11-16 | Recommendations | Abrir formulario, validar y guardar recomendación fundamentada |
| CU09 | 1-10 | Búsqueda y resumen del legajo | Mantener docente y proceso seleccionados |
| CU09 | 11-18 | Reports y modelo de instantánea | Configurar y generar informe a partir de resultados y recomendación vigentes |
| CU10 | 1-5 | Legajo de la identidad docente de muestra | Consulta personal sin buscador de terceros |
| CU10 | 6-14 | EvaluationResults, ScoresTable e ítems | Desglosar once rubros, sus componentes y evidencias propias |

Abrir el legajo al seleccionar docente reúne actuaciones en un mismo gesto de interfaz; no altera su orden lógico. Los nombres de controles BCE representan responsabilidades de análisis, no servicios de backend ya construidos. Las fuentes Mermaid conservan los mensajes recibidos; las guardas se describen como alternativas/precondiciones y no renumeran el flujo principal.

### Discrepancias corregidas

| Hallazgo | Riesgo | Corrección |
| --- | --- | --- |
| Suma redondeada por ítem a centésimas | 54.999 podía convertirse en 55 | Suma decimal escalada sin redondeo por ítem; presentación conserva más de dos decimales |
| Documento activo fuera del filtro o con lista vacía | Registrar un veredicto sobre una evidencia que ya no se ve | Selección derivada del conjunto filtrado; sin documentos no hay formulario; cambio de documento reinicia borrador |
| Revisar documentos después de finalizar evaluación | Modificar antecedentes sin reabrir la etapa | CU06 queda de lectura al concluir; reapertura y reevaluación requieren actuaciones fuera del prototipo |
| Evaluación de muestra concluida con validaciones pendientes por defecto | Emitir recomendación/informe contradictorio | Antecedentes de muestra coherentes para expedientes concluidos; Elena queda abierta para CU06 |
| Registros locales anteriores podían contradecir el cierre | Reutilizar una recomendación con documentos posteriores | Se conserva historial, se señalan inconsistencias y se bloquean nueva recomendación/informe final hasta revisión competente |
| Recomendación anterior a revisión documental o cierre actualizado | Informe final con recomendación desactualizada | Guarda de vigencia temporal y de condiciones; borradores conservan los avisos de su generación |
| Trazabilidad decía que no había pantallas ni pruebas | Documentación desactualizada respecto del código | Cobertura real y evidencia actualizadas en la matriz y esta nota |

Una evidencia **rechazada** es una revisión decidida; no se exige aprobar todos los méritos para concluir ni para recomendar no ratificación. Un estado observado o un cambio posterior al cierre requiere revisión del expediente. Estos controles son decisiones del prototipo para respetar la separación de etapas; no resuelven por sí solos casos normativos ambiguos.

### Coherencia entre fases

1. Elena: revisión abierta, validaciones editables y puntaje provisional. No emite recomendación ni informe final; puede generar resumen/borrador con avisos.
2. Ana y Luis: resultados precargados concluidos y antecedentes de muestra revisados antes del cierre. Documentos de lectura; puede emitirse recomendación si no hay inconsistencias.
3. Luis: 50 puntos permite recomendar no ratificación, sin emitirla automáticamente ni convertirla en resolución. Ratificación/promoción quedan deshabilitadas.
4. Ana: 77.1 supera el mínimo; la propuesta de promoción depende además de condiciones precargadas. El prototipo no sustituye la comprobación institucional de RDN-03/04.
5. Informes: requieren resultados coherentes y recomendación vigente para modalidad final. Conservan instantánea; los anteriores no se reescriben ni se consideran certificados del estado actual.
6. CU10: consulta el legajo de Ana. Una observación registrada para Elena no debe aparecer como observación de Ana.

No se implementa una acción de finalizar CU07 ni se avanza de fase al aprobar el último documento. Tampoco hay aprobación de consejos, publicación institucional o ejecución presupuestal por emitir una recomendación.

### Cobertura real de requisitos

| RDN | Cobertura del frontend actual |
| --- | --- |
| 01 | Contexto de categoría y fecha de ejemplo; historial, modalidad y dedicación completos pendientes |
| 02 | Tipo de proceso precargado; inicio/autorización no implementados |
| 03-04 | Condición de promoción precargada; comprobación académica, plaza, MEF, financiamiento y mérito no implementados |
| 05 | Actor del ejemplo; designación, incompatibilidades y permisos reales no implementados |
| 06 | Consulta de evidencias ficticias e historial de validaciones; carga, versiones de archivos y custodia institucional pendientes |
| 07 | Citación, instalación y recepción no implementadas |
| 08 | Observación justificada en CU06; comunicación, respuesta y plazo de subsanación no implementados |
| 09 | Obtención y comunicación de documentos de oficio no implementadas |
| 10 | Consulta de puntajes precargados; validación documental no equivale a cálculo por mérito de CU07 |
| 11 | Consulta de componentes de clase/entrevista; registro de evaluadores pendiente |
| 12 | Total y umbral sin redondeo; acta suscrita y consolidación institucional pendientes |
| 13 | Recomendación e informe local con instantánea; firma, elevación y trámite institucional pendientes |
| 14-17 | Publicación, reclamaciones, consejos, impugnaciones y calendario no implementados |
| 18 | Distinción entre recomendación y resultado institucional; resolución y ejecución presupuestal pendientes |

Las funciones por implementar son límites del alcance actual, no pantallas certificadas por esta revisión. Véase [[01-Contexto/Descripción del proyecto#Alcance y supuestos]].

### Evidencia de verificación

- Build y lint del frontend, y 11 pruebas del modelo, incluidas regresiones de 54.999 y 54.995 frente a 55.
- Navegador: filtro vacío sin formulario, cambio de selección sin arrastrar texto, registro de observación en Elena y cierre documental de Luis.
- Navegador: recomendación negativa de Luis e informe con sus once rubros; Elena bloqueada para recomendación/final y con borrador provisional persistente.
- Navegador: antecedentes antiguos de Ana identificados como pendientes de revisión, sin borrar recomendaciones o informes previos; CU10 mantiene solo datos propios.
- Correspondencia de mensajes y fuentes editables verificada; [[04-Implementación/Interfaces/Validación de interfaces#Validación CU06 a CU10]] detalla recorridos y límites de presentación.

La descarga conserva la limitación del permiso rechazado en la revisión previa; no se volvió a intentar ni se dio por verificada. Esta revisión tampoco acredita autenticación, accesibilidad completa o vigencia normativa externa.

### Evidencia visual de cierre

CU06 conserva consulta documental después de concluir la evaluación; no ofrece formulario de nuevo veredicto.

![[04-Implementación/Interfaces/Recursos/CU06-cierre.jpg]]

## Contraste con diagramas de colaboración

> [!info] Antecedente de implementación
> Esta nota conserva la revisión de una etapa anterior. Para CU00, los diagramas consolidados, los títulos vigentes y el estado actual del informe, consultar [[05-Entregables/Sincronización del informe y CU00]]. Las cantidades de páginas de aquella etapa no describen el total consolidado actual.


> Nota histórica de la rama entrante. La interfaz vigente prioriza la aplicación integrada de `33fcdc5`; sus rutas, nombres y límites se describen en [[04-Implementación/Frontend funcional con datos simulados]] y [[04-Implementación/Resolución del pull y prioridad de interfaz]]. El módulo `documentWorkflow.ts` se conserva por compatibilidad; la aplicación utiliza el repositorio central.

Revisión del 15/10/2026. Referencias: páginas CU01–CU05/CU07 de `Diagramas_Colaboracion.drawio`, páginas CU06-C/CU08-C/CU09-C/CU10-C de `Diagramas_Colaboracion.drawio`, SVG de colaboración CU11–CU14, sección de casos de uso de `InformeADS_II_Entrega_02.typ` y especificaciones de la bóveda. Los ajustes corresponden al frontend; los diagramas no se modificaron.

### Diferencias corregidas

| CU | Diferencia encontrada | Ajuste de interfaz |
| --- | --- | --- |
| CU01 | La navegación guardaba directamente en los méritos definitivos; faltaba una acción de guardado del legajo. | Borrador separado (`draftMerits`), conservación al navegar entre rubros y botón Guardar legajo. El guardado valida los datos obligatorios de los méritos. La presentación y las consultas externas utilizan los méritos confirmados. |
| CU02 | Se permitía presentar un mérito sin archivos adjuntos. | Se exige al menos un documento guardado; los rubros faltantes siguen siendo advertencias. Se muestran los documentos del resumen con previsualización. Los cambios pendientes en borrador deben guardarse antes de presentar. |
| CU03 | Se importaban todas las observaciones históricas, incluso cuando una validación posterior ya había sustituido ese veredicto. | La consulta de nuevas observaciones utiliza solamente la última validación de cada documento. No elimina observaciones que ya fueron importadas. |
| CU04 | Era posible enviar usando correcciones guardadas antiguas mientras el formulario contenía cambios nuevos sin guardar. Se marcaban como enviadas también las observaciones resueltas. | El envío exige guardar cada corrección modificada, contar con archivo y vencimiento comunicado vigente; solo marca las observaciones pendientes. |
| CU05 | Podía mostrarse un estado vacío aunque hubiera méritos nuevos en el rubro consultado. | El estado vacío considera tanto documentos precargados como méritos confirmados de CU01. |
| CU06/CU08/CU09 | El buscador compartido permitía elegir docentes de otra asignación, mientras CU05/CU07 restringían la comisión de muestra a Ingeniería de Sistemas. | El buscador utiliza la misma asignación de muestra, también para las facultades disponibles. Esto es un control local del prototipo. |
| CU07 | La pantalla mostraba puntajes y formularios, pero no permitía consultar la documentación del legajo en ese recorrido. | Se muestra el legajo con documentos, justificaciones vigentes y archivos confirmados antes del formulario de calificación. |
| CU09 | La selección mostraba un resumen del docente sin documentación del legajo antes de configurar el informe. | Se incorpora la consulta del legajo antes de los parámetros. La generación sigue conservando una instantánea de la evaluación. |
| CU10/CU11 | La consulta personal entraba directamente a los resultados. | Se permite abrir el propio legajo y consultar sus documentos antes de abrir el detalle de evaluación. Se reinicia la consulta al cambiar de cuenta o ruta. |

### Correspondencias revisadas sin cambios de formulario

- CU06: selección de documento, consulta de su contenido, veredicto obligatorio, justificación, registro y estado actualizado. Las evaluaciones concluidas se consultan sin nueva calificación documental.
- CU07: ajuste justificado dentro del máximo, clase magistral, entrevista, historial y actualización del total/mínimo. No se cambia la tabla ni se añade una regla de calificación.
- CU08: selección de docente, consulta del resultado de evaluación, apertura de formulario, recomendación fundamentada y guardado. La emisión requiere evaluación finalizada coherente.
- CU11: cuenta docente vinculada, comprobación de perfil y consulta de su propia evaluación.
- CU12: búsqueda por rol, registro de usuario y modificación de usuario/roles.
- CU13: búsqueda de rubro, alta y modificación de criterios, conservando versiones utilizadas.
- CU14: búsqueda de convocatoria, registro y cambio de estado.

### Límites vigentes

El almacenamiento es local y las asignaciones son datos de muestra. Los documentos nuevos de CU01 pueden consultarse desde CU05/CU07/CU09 y el portal personal, pero CU06 y los informes de validación continúan trabajando con el conjunto de evidencias precargadas; no se presenta esta revisión como integración completa del repositorio documental. CU07 sigue sin motor exhaustivo por mérito ni cierre de evaluación. No se inventa un calendario institucional ni se calcula un vencimiento de subsanación no comunicado. Véanse [[04-Implementación/Interfaces/Evolución funcional#Integración CU11 a CU14 y revisión funcional (revisión anterior)]] y [[01-Contexto/Normativa del proceso#Plazos y calendario]].

### Verificación

Pruebas de regresión para CU01/CU02/CU04, junto con las pruebas existentes: 22 aprobadas. Compilación TypeScript/Vite y ESLint. Renderizado React mediante Vite SSR de 14 vistas, sin errores. El renderizado estático no sustituye una prueba interactiva en navegador de carga de archivos, teclado o adaptación móvil.
