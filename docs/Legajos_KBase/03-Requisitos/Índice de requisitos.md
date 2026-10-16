---
tipo: indice
tags: [requisitos, trazabilidad]
---
# Índice de requisitos

## Requisitos existentes de la discusión del equipo

Se conservan los identificadores previos. “Identificado” no significa implementado ni validado por el PDF en todos sus detalles.

| ID | Resumen existente | Relación con el reglamento |
| --- | --- | --- |
| RF01 | Cargar PDF/PNG y previsualizar | Soporte documental derivado; formatos y previsualización son decisión de producto |
| RF02 | Organizar documentos por 11 rubros | Art. 14 y tabla; distribución corregida en [[02-Normativa/Tabla de calificaciones]] |
| RF03 | Mostrar instrucciones por rubro | Propuesta de interfaz para comunicar condiciones de tabla |
| RF04 | Editar/reemplazar/eliminar antes de confirmar | Decisión de producto; art. 13.b permite actualizar antes de evaluación |
| RF05 | Mostrar documentación faltante | Soporte de revisión/subsanación del art. 13.d |
| RF06 | Presentar legajo y registrar fecha/hora | Derivación del proceso; recepción por comisión es hito del art. 13.c |
| RF07 | Consultar estado y observaciones | Propuesta de seguimiento; art. 13.d-e y publicación de resultados |
| RF08 | Subsanar en 3 días hábiles | Art. 13.d; cómputo y consecuencias pendientes de criterio |

## Catálogo RF09–RF19 del informe actual

Fuente: sección Requisitos Funcionales de `docs/InformeADS_II_Entrega_02.typ`. Sustituye la anterior referencia agrupada del equipo; los RDN mantienen su numeración y carácter de propuesta normativa.

| ID | Resumen vigente | CU relacionado |
| --- | --- | --- |
| RF09 | Consultar legajos y verificar manualmente autenticidad y pertinencia | CU05, CU06 |
| RF10 | Registrar aprobación, rechazo u observación y justificación | CU06 |
| RF11 | Calcular puntajes, límites, exclusiones y bonificaciones | CU07 |
| RF12 | Registrar y ajustar puntajes, clase magistral y entrevista | CU07 |
| RF13 | Verificar mínimo de 55 sin redondeo | CU07 |
| RF14 | Registrar recomendaciones y generar informes | CU08, CU09 |
| RF15 | Consultar resultados según permisos | CU10 (detalle), CU11 (resultados) |
| RF16 | Administrar usuarios y asignar roles | CU12 |
| RF17 | Configurar Tabla de Calificaciones | CU13 |
| RF18 | Gestionar períodos/estados y consultar legajos según permisos | CU14, CU05 |
| RF19 | Conservar historial y registrar operaciones, responsables y fechas | Transversal |

CU00 se relaciona con RNF08 (autenticación) y no introduce ni renumera un RF. La implementación actual es de interfaz, sin backend. Publicación y reclamaciones RDN-14 no se confunden con RF15. La comprobación del mínimo permanece en CU07, aunque CU07d no sea un caso separado.

## Propuestas derivadas del PDF

[[Requisitos derivados del reglamento]] usa **RDN-01 a RDN-18** para no colisionar con los RF. No reemplaza ni aprueba automáticamente el catálogo del equipo.

## Documentación relacionada

- [[Requisitos no funcionales]].
- [[Matriz de trazabilidad]].
- [[Escenarios de validación normativa]].
- [[02-Normativa/Reglas de negocio]].
