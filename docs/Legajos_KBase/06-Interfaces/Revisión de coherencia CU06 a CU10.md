---
tipo: revision-de-coherencia
fecha: 2026-10-15
estado: verificado-en-alcance-de-prototipo
tags: [interfaces, casos-de-uso, trazabilidad, revision]
---
# Revisión de coherencia CU06 a CU10

## Resultado y alcance

Los recorridos principales de CU06, CU08, CU09 y CU10 corresponden a los participantes, acciones y resultados de las especificaciones del equipo. Se corrigieron discrepancias de cálculo, selección y fases. La cobertura es de **prototipo local**, no de implementación integral del proceso institucional.

La revisión cruzó especificaciones y mensajes BCE, [[03-Requisitos/Matriz de trazabilidad]], [[04-Análisis/Procesos del negocio]], [[04-Análisis/Estados del expediente]], [[02-Normativa/Tabla de calificaciones]], identidad visual, componentes React, modelo y pruebas. Los escenarios generales EV siguen siendo un catálogo; esta revisión no convierte todo el catálogo en pruebas ejecutadas.

## Correspondencia entre mensajes y pantallas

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

## Discrepancias corregidas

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

## Coherencia entre fases

1. Elena: revisión abierta, validaciones editables y puntaje provisional. No emite recomendación ni informe final; puede generar resumen/borrador con avisos.
2. Ana y Luis: resultados precargados concluidos y antecedentes de muestra revisados antes del cierre. Documentos de lectura; puede emitirse recomendación si no hay inconsistencias.
3. Luis: 50 puntos permite recomendar no ratificación, sin emitirla automáticamente ni convertirla en resolución. Ratificación/promoción quedan deshabilitadas.
4. Ana: 77.1 supera el mínimo; la propuesta de promoción depende además de condiciones precargadas. El prototipo no sustituye la comprobación institucional de RDN-03/04.
5. Informes: requieren resultados coherentes y recomendación vigente para modalidad final. Conservan instantánea; los anteriores no se reescriben ni se consideran certificados del estado actual.
6. CU10: consulta el legajo de Ana. Una observación registrada para Elena no debe aparecer como observación de Ana.

No se implementa una acción de finalizar CU07 ni se avanza de fase al aprobar el último documento. Tampoco hay aprobación de consejos, publicación institucional o ejecución presupuestal por emitir una recomendación.

## Cobertura real de requisitos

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

Las funciones por implementar son límites del alcance actual, no pantallas certificadas por esta revisión. Véase [[01-Contexto/Alcance y supuestos]].

## Evidencia de verificación

- Build y lint del frontend, y 11 pruebas del modelo, incluidas regresiones de 54.999 y 54.995 frente a 55.
- Navegador: filtro vacío sin formulario, cambio de selección sin arrastrar texto, registro de observación en Elena y cierre documental de Luis.
- Navegador: recomendación negativa de Luis e informe con sus once rubros; Elena bloqueada para recomendación/final y con borrador provisional persistente.
- Navegador: antecedentes antiguos de Ana identificados como pendientes de revisión, sin borrar recomendaciones o informes previos; CU10 mantiene solo datos propios.
- Correspondencia de mensajes y fuentes editables verificada; [[06-Interfaces/Validación CU06 a CU10]] detalla recorridos y límites de presentación.

La descarga conserva la limitación del permiso rechazado en la revisión previa; no se volvió a intentar ni se dio por verificada. Esta revisión tampoco acredita autenticación, accesibilidad completa o vigencia normativa externa.

## Evidencia visual de cierre

CU06 conserva consulta documental después de concluir la evaluación; no ofrece formulario de nuevo veredicto.

![[06-Interfaces/Recursos/CU06-cierre.jpg]]
