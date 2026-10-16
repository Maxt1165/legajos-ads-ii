---
tipo: trazabilidad
tags: [requisitos, reglas, casos-de-uso]
---
# Matriz de trazabilidad

Puente entre [[Reglamento.pdf]], [[02-Normativa/Reglas de negocio]], requisitos propuestos y artefactos existentes. Las asociaciones con CU son de análisis, no confirmación de implementación ni modificación del trabajo del equipo.

| RDN | Reglas / fuente | RF o CU existente relacionado | Validación documental |
| --- | --- | --- | --- |
| RDN-01 | RN-01/02/03/08/10/11; arts. 1-4, 16, 19 | Sin CU consolidado | EV-10, EV-11 |
| RDN-02 | RN-09/13/16; arts. 8, 13, 17 | RF06 parcialmente; inicio sin CU consolidado | EV-12 |
| RDN-03 | RN-04/07/10/11/12; arts. 2, 6, 19 | Sin CU consolidado | EV-10, EV-11 |
| RDN-04 | RN-05/06; art. 6 | Sin CU consolidado | EV-10 |
| RDN-05 | RN-13/14/15; arts. 9-10 | Sin CU consolidado | EV-13 |
| RDN-06 | RN-17/18/28; arts. 13-15, tabla | RF01-RF04; CU06 como consumidor | EV-02, EV-04, EV-14 |
| RDN-07 | RN-18; art. 13.a-c; PLA-01/02 | RF06 parcial; distinguir entrega/recepción | EV-12 |
| RDN-08 | RN-19; art. 13.d | RF05/RF07/RF08; CU06 | EV-12 |
| RDN-09 | RN-20; art. 13.e | CU06; precisar alcance RF09/RF10 | EV-14 |
| RDN-10 | RN-28/29/31-35/37-42; tabla | CU06/CU07; RF09-RF13 agrupados | EV-02 a EV-09, EV-15 |
| RDN-11 | RN-21/36; art. 13.e, tabla 5 | CU07b/CU07c | EV-06 |
| RDN-12 | RN-23/30; arts. 13.e y 18 | CU07; CU08 para recomendación; CU10 para consulta | EV-01, EV-16 |
| RDN-13 | RN-24; arts. 11.b/13.f | CU08/CU09; RF14 | EV-16 |
| RDN-14 | RN-22/26; arts. 11/13.e | Publicación/reclamaciones sin CU consolidado; CU10 es consulta | EV-17 |
| RDN-15 | RN-25; arts. 12/13.g | Sin CU consolidado | EV-16 |
| RDN-16 | RN-27; art. 20 | Sin CU consolidado | EV-17 |
| RDN-17 | RN-16/19/21/22/26; PLA-01 a PLA-08 | RF08 parcial | EV-12, EV-17 |
| RDN-18 | RN-03/05/24/25; arts. 4, 6, 12-13 | CU08 parcial; resolución/ejecución sin CU | EV-10, EV-16 |

Los EV son escenarios propuestos en [[Escenarios de validación normativa]], **no pruebas ejecutadas**. Los DN aplicables se consultan en [[02-Normativa/Dudas e inconsistencias del reglamento]].

## Artefactos por completar

| Artefacto | Estado |
| --- | --- |
| Diagramas de comunicación y secuencia | Editables consolidados CU00–CU10; CU11–CU14 disponibles como SVG. Véase [[05-Diseño UML/Índice de diagramas]] |
| Pantallas | Interfaz integrada CU00–CU14 con datos locales; sin backend. Véase [[06-Interfaces/Índice de interfaces]] |
| Pruebas de software | 42 pruebas correctas en la revisión con CU00; los EV normativos no se declaran ejecutados |
| Catálogo RF01–RF19 | Disponible en el `.typ`; resumido en [[03-Requisitos/Índice de requisitos]] |
| CU10 / CU11 | Detalle / consulta de resultados según RF15; CU10 agregado al diagrama general |
| CU07d | El equipo lo marcó descartado; ubicar la comprobación de 55 sin redondeo en CU07 |

Caso de uso de referencia: [[05-Diseño UML/Casos de uso/Casos de uso by MaxAl]]. El catálogo RDN complementa el análisis sin renumerar los CU/RF del equipo.

## Especificaciones e implementación de referencia

- [[05-Diseño UML/Casos de uso/CU06 - Validar documentación]].
- [[05-Diseño UML/Casos de uso/CU08 - Registrar recomendaciones de evaluación]].
- [[05-Diseño UML/Casos de uso/CU09 - Generar informes de evaluación]].
- [[05-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]].
- [[06-Interfaces/Interfaces CU06 a CU10]]: prototipos locales; no certifican implementación de backend ni controles institucionales.

## Cobertura efectiva

La correspondencia conceptual con un RDN no significa que esté implementado íntegramente. CU06 registra observaciones, pero no tramita toda la subsanación RDN-08 ni comunicación de oficio RDN-09. CU08/CU10 consumen resultados de muestra, sin registrar acta RDN-12. CU09 genera informes locales, sin elevar ni aprobar expedientes. La tabla de [[06-Interfaces/Revisión de coherencia CU06 a CU10#Cobertura real de requisitos]] detalla los 18 RDN.
