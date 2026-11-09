# Trazabilidad y validación

La matriz enlaza fuentes y artefactos; los escenarios son propuestas de validación y no acreditan pruebas ejecutadas.

## Matriz de trazabilidad

Puente entre [[Reglamento.pdf]], [[01-Contexto/Normativa del proceso#Reglas de negocio]], requisitos propuestos y artefactos existentes. Las asociaciones con CU son de análisis, no confirmación de implementación ni modificación del trabajo del equipo.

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
| RDN-10 | RN-28/29/31-35/37-42; tabla | CU06/CU07; RF09–RF10 validación y RF11–RF13 cálculo/calificación | EV-02 a EV-09, EV-15 |
| RDN-11 | RN-21/36; art. 13.e, tabla 5 | CU07b/CU07c | EV-06 |
| RDN-12 | RN-23/30; arts. 13.e y 18 | CU07; CU08 para recomendación; CU10 para consulta | EV-01, EV-16 |
| RDN-13 | RN-24; arts. 11.b/13.f | CU08/CU09; RF14 | EV-16 |
| RDN-14 | RN-22/26; arts. 11/13.e | Publicación/reclamaciones sin CU consolidado; CU10 es consulta | EV-17 |
| RDN-15 | RN-25; arts. 12/13.g | Sin CU consolidado | EV-16 |
| RDN-16 | RN-27; art. 20 | Sin CU consolidado | EV-17 |
| RDN-17 | RN-16/19/21/22/26; PLA-01 a PLA-08 | RF08 parcial | EV-12, EV-17 |
| RDN-18 | RN-03/05/24/25; arts. 4, 6, 12-13 | CU08 parcial; resolución/ejecución sin CU | EV-10, EV-16 |

Los EV son escenarios propuestos en [[02-Análisis/Requisitos/Trazabilidad y validación#Escenarios de validación normativa]], **no pruebas ejecutadas**. Los DN aplicables se consultan en [[01-Contexto/Normativa del proceso#Dudas e inconsistencias del reglamento]].

### Correspondencia con el alcance textual del informe

| Módulo de `InformeADS_II_Entrega_02.typ` | RF | CU e interfaz relacionados |
| --- | --- | --- |
| Gestión de legajos | RF01–RF08 | CU01–CU04; [[04-Implementación/Interfaces/Índice de interfaces#Índice de interfaces (estado actualizado)]] |
| Validación de documentos | RF08–RF10 | CU05–CU06 |
| Evaluación y calificación | RF11–RF15 | CU07–CU11; CU10 detalla la evaluación y CU11 consulta resultados |
| Administración | RF16–RF19 | CU12–CU14; RF19 es transversal |
| Consulta y seguimiento | RF07, RF15, RF18–RF19 | CU03, CU05, CU10–CU11 y actividad |

Los **RNF01–RNF21** de la segunda entrega se mantienen en [[02-Análisis/Requisitos/Catálogo de requisitos#Requisitos no funcionales]]. En particular, CU00 se relaciona con RNF08 (autenticación), RNF05–RNF06 fijan metas de 3 y 5 segundos y RNF20 describe la arquitectura prevista. La correspondencia con pantallas y pruebas locales no demuestra cumplimiento de tiempos, seguridad de servidor, persistencia entre dispositivos ni despliegue institucional.

### Artefactos por completar

| Artefacto | Estado |
| --- | --- |
| Diagramas de comunicación y secuencia | Editables consolidados CU00–CU10; CU11–CU14 disponibles como SVG. Véase [[03-Diseño UML/Índice de diagramas]] |
| Pantallas | Interfaz integrada CU00–CU14 con datos locales; sin backend. Véase [[04-Implementación/Interfaces/Índice de interfaces#Índice de interfaces (estado actualizado)]] |
| Pruebas de software | 42 pruebas correctas en la revisión con CU00; los EV normativos no se declaran ejecutados |
| Catálogo RF01–RF19 | Disponible en el `.typ`; resumido en [[02-Análisis/Requisitos/Catálogo de requisitos#Índice de requisitos]] |
| CU10 / CU11 | Detalle / consulta de resultados según RF15; CU10 agregado al diagrama general |
| CU07d | El equipo lo marcó descartado; ubicar la comprobación de 55 sin redondeo en CU07 |

Caso de uso de referencia: [[03-Diseño UML/Casos de uso/Casos de uso by MaxAl]]. El catálogo RDN complementa el análisis sin renumerar los CU/RF del equipo.

### Especificaciones e implementación de referencia

- [[03-Diseño UML/Casos de uso/CU06 - Validar documentación]].
- [[03-Diseño UML/Casos de uso/CU08 - Registrar recomendaciones de evaluación]].
- [[03-Diseño UML/Casos de uso/CU09 - Generar informes de evaluación]].
- [[03-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]].
- [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]]: prototipos locales; no certifican implementación de backend ni controles institucionales.

### Cobertura efectiva

La correspondencia conceptual con un RDN no significa que esté implementado íntegramente. CU06 registra observaciones, pero no tramita toda la subsanación RDN-08 ni comunicación de oficio RDN-09. CU08/CU10 consumen resultados de muestra, sin registrar acta RDN-12. CU09 genera informes locales, sin elevar ni aprobar expedientes. La tabla de [[04-Implementación/Interfaces/Validación de interfaces#Cobertura real de requisitos]] detalla los 18 RDN.

## Escenarios de validación normativa

Guía para revisión del análisis y futuras pruebas. **No son pruebas ejecutadas** ni evidencian software implementado. Fuente: [[Reglamento.pdf]], arts. 6, 9-20 y tabla pp. 8-10.

| ID | Dato / situación | Resultado esperado o pregunta que debe resolverse | Fuente |
| --- | --- | --- | --- |
| EV-01 | Total 54.99 frente a 55.00 | El primero no cumple mínimo; el segundo cumple umbral, sin garantizar por sí solo ratificación/promoción | Art. 18 |
| EV-02 | Título, maestría y doctorado acreditados | 25 por mayor grado excluyente; no 60 | Tabla 1 |
| EV-03 | Tres ponencias internacionales elegibles | 1.5 por evento: 4.5 bruto, limitado a 4 en 2.1 | Tabla 2.1 |
| EV-04 | Capacitación anterior a categoría y otra de exactamente 3 meses | Primera no elegible en 2.2; segunda requiere criterio por intervalos superpuestos | Tabla 2.2; DN-09 |
| EV-05 | Investigación previa a categoría, dos investigaciones elegibles y tesis/tesina adicional | Excluir previa; tramo de dos trabajos 7; combinación con tesis queda pendiente de criterio | Tabla 3; DN-11 |
| EV-06 | Clase con 1/3/3/1 y entrevista 2 | Clase 8 y total rubro 10; rechazar valores superiores a cada máximo | Tabla 5 |
| EV-07 | 6 meses de Rectorado elegibles, sin superposición | 0.5 por proporcionalidad; si se calcula por fechas exactas, acordar denominador | Tabla 6.1; DN-14 |
| EV-08 | Idioma materno; otro avanzado; tercero avanzado | Materno no puntúa; otros dos pueden sumar 6 con certificados admitidos, máximo 3 por idioma | Tabla 8 |
| EV-09 | Encuesta 65, 66, 85, 86, 54 y 65.5 | 2, 4, 6 y 8 respectivamente; 54 y 65.5 requieren criterio, sin inventar asignación | Tabla 10; DN-17 |
| EV-10 | Docente obtiene 70, sin ratificación previa o sin plaza financiada/registrada | Umbral cumplido; condiciones de promoción incompletas; no otorgar ascenso automático | Arts. 2 y 6 |
| EV-11 | Auxiliar solicita asociado; asociado solicita principal | Verificar respectivamente 3 años/maestría presencial/1 investigación en 3 años y 5 años/doctorado presencial/2 investigaciones en 5 años, además del título | Art. 19 |
| EV-12 | Comisión recibe legajo incompleto | Registrar recepción, sesión entre días hábiles 5 y 10 y subsanación 3 días hábiles; validar suspensión/ampliación antes de computarla | Art. 13.a-d; DN-03/04 |
| EV-13 | Decano evaluado o parentesco prohibido entre integrantes | Registrar reemplazo conforme art. 9.a; no conformar comisión con parentesco del art. 10 | Arts. 9-10 |
| EV-14 | Nueva versión del documento después de revisión y evidencia de oficio adicional | Conservar versión evaluada, origen y decisión; registrar conocimiento de oficio antes de evaluar | Art. 13.e; propuesta de integridad |
| EV-15 | Módulo sin constancia o sin disponibilidad en ambas bibliotecas | No tratarlo como módulo plenamente acreditado; registrar condición faltante y decisión competente | Nota p. 10 |
| EV-16 | Comisión propone promoción y el Consejo de Facultad aprueba dictamen | Mantener diferenciadas recomendación, aprobación, resolución y ejecución; informe conserva resultados y acta suscrita | Arts. 6 y 12-13 |
| EV-17 | Publicación, reclamación y posterior impugnación | Conservar fecha/contenido de publicación; distinguir art. 11.c de instancias del art. 20; no extender 24 horas a impugnación | Arts. 11, 13.e y 20 |

### Controles complementarios de tabla

- Máximos: 25 + 10 + 10 + 6 + 10 + 7 + 3 + 6 + 9 + 8 + 6 = 100.
- Eventos: máximo 4; capacitación: 6; cargos: 5; organización: 2.
- Cinco indicadores departamentales con cumplimiento 100 %: 5 × 1.2 = 6.
- Tres módulos plenamente acreditados: 3; agregar un libro no puede superar el máximo 3 del rubro.
- Consejería acreditada al 100 %: 4; asesoría de tesis no puede superar 5; total rubro 9.
- Siete actividades de responsabilidad social no pueden superar 6 puntos.
- Tiempo de servicios y carga lectiva no reciben puntos propios (art. 14).

Para casos sin fórmula cerrada, el resultado esperado es **identificar la falta de criterio y conservar su resolución**, no simular una regla inexistente.
