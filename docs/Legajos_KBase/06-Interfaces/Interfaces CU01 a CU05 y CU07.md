---
tags: [interfaces, frontend, colaboracion]
---
# Interfaces CU01 a CU05 y CU07

> [!info] Antecedente de implementación
> Esta nota conserva la revisión de una etapa anterior. Para CU00, los diagramas consolidados, los títulos vigentes y el estado actual del informe, consultar [[09-Entregables/Sincronización del informe y CU00]]. Las cantidades de páginas de aquella etapa no describen el total consolidado actual.


> Nota histórica de la rama entrante. La interfaz vigente prioriza la aplicación integrada de `33fcdc5`; sus rutas, nombres y límites se describen en [[07-Implementación/Frontend funcional con datos simulados]] y [[07-Implementación/Resolución del pull y prioridad de interfaz]]. El módulo `documentWorkflow.ts` se conserva por compatibilidad; la aplicación utiliza el repositorio central.

Implementación React + TypeScript + Tailwind en `frontend/src/features/records/`. Referencias: las seis páginas de `docs/Diagramas/Diagramas_Colaboracion.drawio`, [[04-Análisis/Clases]], [[06-Interfaces/Identidad visual]], [[02-Normativa/Tabla de calificaciones]] y [[02-Normativa/Plazos y calendario]].

## Correspondencia con colaboración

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

## Modelo y conservación del trabajo previo

`Merit`, `Attachment`, `Observation`, el registro de pruebas y el historial de ajustes representan las interacciones de RegistroMerito, Documento/VersionDocumento, ObservacionDocumental/Subsanacion, PruebaEvaluacion y AjustePuntaje. El formulario recoge datos específicos de institución, duración/cantidad/nivel además de fecha y descripción; no se introduce un motor normativo completo por subítem.

Los módulos CU06/CU08/CU09/CU10, su modelo, datos y clave `legajos-evaluacion-demo-v1` se conservan. `App.tsx` incorpora enlaces y renderizado de las nuevas pantallas. Los puntajes de CU07 se comparten en la sesión con las vistas existentes a través del docente seleccionado, sin modificar sus componentes. Las evaluaciones concluidas permanecen bloqueadas para calificar. Elena permite probar CU07.

Claves nuevas: `legajos-registro-v1-D-001` para registro, presentación y subsanación de Ana; `legajos-calificacion-v1` para puntajes, pruebas e historial. Archivos PDF/PNG/JPG de hasta 2 MB se leen como datos locales. El límite total depende del navegador: si falla la persistencia se informa que solo se conserva la sesión. El prototipo no sustituye almacenamiento documental de servidor.

## Recorridos y límites

1. CU01: elegir rubro y subítem, completar mérito y adjuntar PDF o imagen. Añadir al borrador, previsualizar, editar y navegar entre rubros. La navegación conserva los datos del mérito en borrador; Guardar legajo confirma los cambios y no equivale a presentar.
2. CU02: comprobar documentación, revisar faltantes y confirmar. Se exige al menos un documento adjunto en el legajo guardado y guardar cualquier cambio pendiente en borrador. Los faltantes son advertencias: tener evidencia por rubro no certifica admisibilidad ni autenticidad. La clase/entrevista corresponde a la comisión.
3. CU03/CU04: sin observaciones se muestra un estado vacío. Se pueden importar observaciones de CU06 del mismo docente. CU06 no registra el vencimiento, por lo que se informa su ausencia y se bloquea el envío; no se inventa un cómputo de días hábiles ni se añade ese campo al trabajo del compañero. El formulario de corrección permite preparar el borrador; para habilitar el envío, el dato `Observation.deadline` debe proceder de una comunicación institucional incorporada a los datos. No hay backend ni flujo de comunicación del plazo en este alcance.
4. CU05: buscar Ana o Elena; Luis pertenece a otra asignación. Abrir detalle y filtrar documentos por rubro.
5. CU07: seleccionar Elena, ajustar un rubro y justificar. Registrar clase y luego entrevista. Cambiar de pantalla y regresar conserva las notas. Se reutiliza `totalScore`, que suma sin redondear cada ítem para alcanzar 55. Los máximos de rubro y pruebas se validan; los ajustes por rubro no sustituyen un cálculo exhaustivo de cada criterio documental ni verifican por sí solos exclusiones o elegibilidad.

No se implementan autenticación, autorizaciones de servidor, convocatoria configurable, notificaciones, revisión final de subsanaciones ni cierre de evaluación. La asignación es una muestra local. Los documentos precargados de CU05 conservan el detalle textual existente; los archivos nuevos de CU01 tienen vista previa real. No se sobrescriben los datos precargados de los casos del compañero con méritos nuevos.

## Identidad y verificación

Reutiliza Panel, Badge, Input, Select, Textarea, Notice, Button y ButtonGroup, sin ampliar su API. Tailwind compone grillas, separación y adaptación móvil; `records.css` añade desplazamiento vertical de navegación y estados de controles. No crea paletas, sombras ni degradados. Se mantienen etiquetas visibles, controles nativos y avisos accesibles.

Verificación: `npm run build`, `npm run lint` y `npm test` (11 pruebas existentes). No se realizó una verificación visual automatizada en navegador; compilación y lint no certifican accesibilidad ni recorridos de archivos de extremo a extremo.


Revisión posterior: [[06-Interfaces/Contraste con diagramas de colaboración]], con ajustes de borrador, presentación, subsanación y consulta documental.
