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

## Referencias presentes en casos de uso

La nota [[05-Diseño UML/Casos de uso/Casos de uso by MaxAl]] usa RF09-RF15. No contiene la especificación completa de cada RF; se registra la agrupación sin inventar una correspondencia individual.

| Identificadores referenciados | Función agrupada | Caso de uso existente |
| --- | --- | --- |
| RF09, RF10 | Validar documentación | CU06 |
| RF11, RF12, RF13 | Evaluar/calificar, clase/entrevista, mínimo | CU07 |
| RF14 | Resultados/recomendaciones e informes | CU08 y CU09 |
| RF15 | Publicación según referencia histórica; definición individual por consolidar | Se separa de CU10, confirmado como consulta por el equipo el 15/10/2026 |

El equipo confirmó CU10 como consulta personal; véase [[05-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]]. RF15 y el descarte del subcaso CU07d requieren consolidación del catálogo. El mínimo de 55 sin redondeo debe quedar cubierto por un criterio verificable de CU07 aunque no tenga caso de uso separado.

## Propuestas derivadas del PDF

[[03-Requisitos/Requisitos derivados del reglamento]] usa **RDN-01 a RDN-18** para no colisionar con los RF. No reemplaza ni aprueba automáticamente el catálogo del equipo.

## Documentación relacionada

- [[03-Requisitos/Requisitos no funcionales]].
- [[03-Requisitos/Matriz de trazabilidad]].
- [[03-Requisitos/Escenarios de validación normativa]].
- [[02-Normativa/Reglas de negocio]].
