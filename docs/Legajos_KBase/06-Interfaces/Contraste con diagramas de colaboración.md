---
tags: [interfaces, colaboracion, revision, frontend]
---
# Contraste con diagramas de colaboración

> [!info] Antecedente de implementación
> Esta nota conserva la revisión de una etapa anterior. Para CU00, los diagramas consolidados, los títulos vigentes y el estado actual del informe, consultar [[09-Entregables/Sincronización del informe y CU00]]. Las cantidades de páginas de aquella etapa no describen el total consolidado actual.


> Nota histórica de la rama entrante. La interfaz vigente prioriza la aplicación integrada de `33fcdc5`; sus rutas, nombres y límites se describen en [[07-Implementación/Frontend funcional con datos simulados]] y [[07-Implementación/Resolución del pull y prioridad de interfaz]]. El módulo `documentWorkflow.ts` se conserva por compatibilidad; la aplicación utiliza el repositorio central.

Revisión del 15/10/2026. Referencias: páginas CU01–CU05/CU07 de `Diagramas_Colaboracion.drawio`, páginas CU06-C/CU08-C/CU09-C/CU10-C de `Diagramas_Colaboracion.drawio`, SVG de colaboración CU11–CU14, sección de casos de uso de `InformeADS_II_Entrega_02.typ` y especificaciones de la bóveda. Los ajustes corresponden al frontend; los diagramas no se modificaron.

## Diferencias corregidas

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

## Correspondencias revisadas sin cambios de formulario

- CU06: selección de documento, consulta de su contenido, veredicto obligatorio, justificación, registro y estado actualizado. Las evaluaciones concluidas se consultan sin nueva calificación documental.
- CU07: ajuste justificado dentro del máximo, clase magistral, entrevista, historial y actualización del total/mínimo. No se cambia la tabla ni se añade una regla de calificación.
- CU08: selección de docente, consulta del resultado de evaluación, apertura de formulario, recomendación fundamentada y guardado. La emisión requiere evaluación finalizada coherente.
- CU11: cuenta docente vinculada, comprobación de perfil y consulta de su propia evaluación.
- CU12: búsqueda por rol, registro de usuario y modificación de usuario/roles.
- CU13: búsqueda de rubro, alta y modificación de criterios, conservando versiones utilizadas.
- CU14: búsqueda de convocatoria, registro y cambio de estado.

## Límites vigentes

El almacenamiento es local y las asignaciones son datos de muestra. Los documentos nuevos de CU01 pueden consultarse desde CU05/CU07/CU09 y el portal personal, pero CU06 y los informes de validación continúan trabajando con el conjunto de evidencias precargadas; no se presenta esta revisión como integración completa del repositorio documental. CU07 sigue sin motor exhaustivo por mérito ni cierre de evaluación. No se inventa un calendario institucional ni se calcula un vencimiento de subsanación no comunicado. Véanse [[06-Interfaces/Integración CU11 a CU14 y revisión funcional]] y [[02-Normativa/Plazos y calendario]].

## Verificación

Pruebas de regresión para CU01/CU02/CU04, junto con las pruebas existentes: 22 aprobadas. Compilación TypeScript/Vite y ESLint. Renderizado React mediante Vite SSR de 14 vistas, sin errores. El renderizado estático no sustituye una prueba interactiva en navegador de carga de archivos, teclado o adaptación móvil.
