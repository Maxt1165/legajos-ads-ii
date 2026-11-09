# Casos de uso del equipo

Actualización del 15/10/2026 a partir de los flujos remitidos por el equipo. Las especificaciones individuales detallan precondiciones, alternativas, reglas, BCE y pantallas.

| CU | Objetivo | Actor principal | Requisitos relacionados |
| --- | --- | --- | --- |
| [[03-Diseño UML/Casos de uso/CU06 - Validar documentación]] | Verificar documentos y registrar veredicto justificado | Comité evaluador | RF09, RF10 |
| CU07 | Evaluar/calificar legajo, clase magistral y entrevista | Comité evaluador | RF11, RF12, RF13 |
| [[03-Diseño UML/Casos de uso/CU08 - Registrar recomendaciones de evaluación]] | Registrar recomendación fundamentada | Comité evaluador | RF14 |
| [[03-Diseño UML/Casos de uso/CU09 - Generar informes de evaluación]] | Generar informes con parámetros y datos de evaluación | Comité evaluador | RF14 |
| [[03-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]] | Consultar el detalle de la propia evaluación | Docente | RF15 según catálogo actual del informe |

CU10 queda definido como «Consultar detalle de evaluación». El informe actual define RF15 como consulta según permisos; publicación se conserva como capacidad distinta de RDN-14 y no se atribuye al docente. El catálogo completo vigente CU00–CU14 está en [[03-Diseño UML/Índice de diagramas]].

## Especificaciones e interfaces

- [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]].
- [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad]].
- [[03-Diseño UML/Índice de diagramas]].

## CU07 conservado de la nota de trabajo

## CU07: 
Evaluar y calificar el legajo: calcular y ajustar puntajes, registrar clase magistral y entrevista, y comprobar el mínimo exigido.
### CU07a: 
Calcular y ajustar puntajes
Comité evaluador: 
1. Buscar docente
2. Actualiza el puntaje 
3. Verifica el puntaje actual autocalculado
### CU07b: 
Registrar clase magistral
Comité evaluador: 
1. Buscar docente
2. Abrir su registro de legajo
3. Abrir formulario de clase magistral
4. Registrar el puntaje obtenido
### CU07c: 
Registrar entrevista
Comité evaluador: 
1. Buscar docente
2. Abrir su registro de legajo
3. Abrir formulario de clase magistral
4. Registrar el puntaje obtenido
### CU07d: 
Comprobar el mínimo exigido.
==🔴Descartado por participación nula del sistema==
