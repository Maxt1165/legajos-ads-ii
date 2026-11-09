---
tipo: contexto
tags: [proyecto, contexto]
---
# Sistema de Legajos para el Ascenso y Ratificación Docente  en la Universidad Nacional de Piura.

Este documento busca centralizar los documentos del legajo docente y respaldar su revisión y evaluación en procesos de ratificación y promoción, con trazabilidad desde la evidencia hasta puntajes, observaciones, informes y decisiones.

* El informe de segunda entrega propone una **plataforma web** para evitar instalaciones individuales y facilitar el acceso desde distintos equipos. Identifica tres perfiles de aplicación: **docente**, **Comisión de Evaluación** y **administrador**. 

 Fuente: `docs/InformeADS_II_Entrega_02.typ`, «Presentación del Proyecto».
 
 ## Navegación: 
- [[01-Contexto/Normativa del proceso]].
- [[01-Contexto/Tabla_de_Calificaciones]]. 

## Objetivos del informe

**Objetivo general.** Diseñar y desarrollar un sistema web para centralizar y validar documentación académica y laboral, automatizar el cálculo de puntajes conforme al reglamento y facilitar la consulta y trazabilidad mediante una arquitectura modular y segura.

**Objetivos específicos:**
1. Modelar en PostgreSQL entidades, atributos, relaciones y restricciones del legajo, la tabla de calificaciones y el proceso.
2. Diseñar módulos de carga, validación y calificación, con interfaces adecuadas a los tres perfiles.
3. Implementar carga guiada, previsualización, edición antes de presentar, validación manual y cálculo automático sujeto a reglas y topes.
4. Validar usabilidad con docentes y comisión, consistencia de datos, cálculo y correcciones.
5. Desplegar la plataforma en un entorno web institucional y evaluar disponibilidad, seguridad, concurrencia e integración con fuentes internas y estatales.
## Contexto normativo

El ámbito abarca docentes ordinarios de las facultades y departamentos académicos (DA) de la Universidad Nacional de Piura: auxiliares, asociados y principales para ratificación; auxiliares y asociados para promoción a categoría inmediata superior (arts. 1-4).

Ratificación reafirma nombramiento en misma categoría/modalidad y es obligatoria al vencer el periodo correspondiente. Promoción exige `ratificación previa, requisitos académicos, vacante financiada, orden de mérito y demás condiciones` de arts. 5-6 y 19. Ambos usan evaluación con máximo 100 y mínimo 55 sin redondeo (art. 18).

**Hechos verificables en el Reglamento

| Hecho | Sustento |
| --- | --- |
| Hay once elementos evaluables y criterios expresamente prohibidos | Art. 14, p. 5 |
| Los rubros tienen topes, exclusiones, bonificaciones y condiciones temporales diferentes | Tabla, pp. 8-10 |
| Docente actualiza legajo; presidente lo solicita a RR. HH.; comisión revisa y puede pedir subsanación | Arts. 13.b-d y 15 |
| El proceso tiene plazos, publicación, acta, informe y decisiones de varios órganos | Arts. 11-13 |
| Promoción depende de requisitos académicos y de plaza, financiamiento, mérito y registro MEF | Arts. 6 y 19 |
| Se prevén reclamaciones e impugnaciones ante instancias diferentes | Arts. 11.c y 20 |

* _**Para detalles sobre el contenido de la tabla que es la principal rectora de la distribución y decisiones de las clases: [[Tabla_de_Calificaciones]]**_

Fuente: [[Reglamento.pdf]]. Estos hechos describen complejidad del proceso, no incidentes observados en la UNP.

## Participantes

* Los actores se identifican en cierta medida en el diagrama de actividades en `legajos-ads-ii\docs\Diagramas\DiagramaActividades.drawio`. 
* Destacados: Docente, comisión por DA, Decano, Consejo de Facultad, Consejo Universitario, Rector, RR. HH. y unidades emisoras de evidencias. 
* Los actores y atribuciones normativas se detallan en [[02-Análisis/Actores y responsabilidades]]. 

## Problemática

### Necesidad del sistema inferida del proceso
- Organizar evidencias de once rubros con reglas distintas.
- Conservar fechas de categoría, méritos, recepción y publicación para aplicar condiciones y plazos.
- Vincular omisiones con subsanaciones sin perder antecedentes.
- Separar revisión documental, puntuación, recomendación y resolución.
- Facilitar informe y seguimiento por actor y etapa.

La evaluación necesita relacionar documentos, fechas, criterios y decisiones de varios participantes. Un repositorio sin clasificación ni historial dificultaría justificar qué evidencia produjo cada puntaje y qué versión fue evaluada. El sistema propuesto busca mantener esa relación y facilitar el seguimiento del expediente.
### Riesgos derivados del procedimiento

- Confundir una condición de elegibilidad con un mérito puntuable.
- Usar documentos de periodos no admitidos o acumular conceptos excluyentes.
- Aplicar mal topes de rubro/subrubro o redondear para alcanzar el mínimo.
- Perder trazabilidad entre omisión, respuesta, evaluación e informe.
- Confundir recomendación con aprobación o promoción ejecutada.
- Automatizar vacíos del PDF sin criterio competente.

RECOMENDACIÓN: Validar con responsables el proceso actual, herramientas utilizadas, volumen y formatos de expedientes, tiempos reales, incidentes, conservación documental y necesidad de integración. El reglamento por sí solo no sustenta afirmar retrasos, pérdida de documentos, duplicidad habitual, falta de transparencia o trabajo exclusivamente manual.
 
### Alcance y supuestos

El reglamento define el proceso de negocio. La selección de funciones que se implementarán es una decisión del equipo. Esta nota distingue el trabajo ya identificado en la bóveda de las ampliaciones derivadas del PDF.

Los RF01-RF08 contemplan carga y previsualización, organización en once rubros, instrucciones, edición antes de confirmar, faltantes, presentación fechada, consulta y subsanación.
Presentes en  [[02-Análisis/Requisitos/Catálogo de requisitos]] 

#### Módulos previstos para la entrega parcial

| Módulo | Funciones descritas en el informe | Requisitos principales |
| --- | --- | --- |
| Gestión de legajos | Carga PDF/PNG, previsualización, once rubros, instrucciones, edición previa, presentación, faltantes y seguimiento | RF01–RF08 |
| Validación de documentos | Consulta de legajos, verificación manual, aprobación/rechazo/observación, justificación y subsanación | RF08–RF10 |
| Evaluación y calificación | Puntajes por rubro y subítem, límites, clase y entrevista, mínimo de 55, recomendaciones, informes y consulta de resultados | RF11–RF15 |
| Administración | Usuarios y roles, tabla de calificaciones, periodos, estados, historial y actividad | RF16–RF19 |
| Consulta y seguimiento | Búsqueda, historial, estado de documentos y postulaciones, acceso por permisos y registro de operaciones | RF07, RF15, RF18–RF19 |
#### Capacidades sustentadas para evaluar inclusión

| Capacidad                                                    | Sustento                | Estado de alcance                                                                    |
| ------------------------------------------------------------ | ----------------------- | ------------------------------------------------------------------------------------ |
| Legajo, evidencias y actualización                           | Arts. 13.b y 15         | Núcleo del proyecto                                                                  |
| Revisión, omisiones y subsanación                            | Art. 13.c-e             | Núcleo del proyecto                                                                  |
| Puntuación por tabla, clase/entrevista, acta e informe       | Arts. 13-14 y 18; tabla | Desarrollada en CU06-CU09 del equipo; consolidar requisitos                          |
| Elegibilidad, historial de categoría y ratificación previa   | Arts. 2-6, 16 y 19      | Propuesta RDN; por priorizar                                                         |
| Autorización de proceso, comisión y reemplazos               | Arts. 8-10              | Propuesta RDN; por priorizar                                                         |
| Publicación y reclamaciones                                  | Arts. 11 y 13.e         | CU10 confirmado como consulta personal; publicación/reclamaciones por definir aparte |
| ==🔴Aprobación por consejos y resoluciones==                 | ==🔴Arts. 12 y 13.g==   | ==🔴Registro o trámite completo por definir==                                        |
| ==🔴Impugnaciones==                                          | ==🔴Art. 20==           | ==🔴Por decidir si se implementa o solo registra referencia externa==                |
| ==🔴Plaza, mérito, financiamiento y ejecución presupuestal== | ==🔴Art. 6==            | ==🔴Por decidir nivel de soporte==                                                   |
#### Límites de lo deducible: 

- Arquitectura, tecnologías, formatos digitales o mecanismos de autenticación.
- Conexión con aplicativo del MEF, RR. HH., bibliotecas u otros sistemas.
- Notificaciones electrónicas, firmas digitales, OCR o validación externa automática.
- Publicación web como sustituto autorizado de vitrinas de Facultad.
- Retención de archivos, respaldo, rendimiento o disponibilidad específicos.
- Procedimiento informático de separación o baja automática por no ratificación.

#### Supuestos y validaciones

| Asunto                                                     | Evidencia disponible                                                   | Estado                        |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------- |
| Vigencia y procedencia oficial de la versión               | PDF local con portada de aprobación/modificaciones                     | No verificado externamente    |
| Proceso actual manual                                      | No consta en PDF                                                       | No asumir                     |
| Todos los expedientes pueden abrirse a cualquier evaluador | No consta                                                              | Definir asignación y permisos |
| Calendario y reglas de vencimiento                         | Solo plazos parcialmente especificados                                 | Validar                       |
| Todas las observaciones producen rechazo si vencen         | No consta consecuencia automática                                      | No asumir                     |
| Alcanzar 55 garantiza promoción                            | Art. 6 exige otras condiciones                                         | Supuesto descartado           |
| El sistema puede resolver ambigüedades normativas          | Transitoria primera remite casos no previstos al Consejo Universitario | Supuesto descartado           |

